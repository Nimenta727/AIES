/*
 * AIES v1.0.5 — DeepSeek-only Apple extension adapter for Shadowrocket.
 * MIT; protocol design adapted from Siri-LLM by baby (Yu9191), 2026.
 * https://github.com/githubdulong/Script/tree/master/BabyBackup/siri-llm
 * See docs/THIRD_PARTY_SIRI_LLM_LICENSE.md for attribution and MIT terms.
 * No Qwen network call, no remote configuration, no raw payload logging.
 */
(function () {
  "use strict";
  var KEY = "SAIRS_DEEPSEEK_API_KEY";
  var HISTORY = "AIES_V1_LOCAL_SESSIONS";
  var API = "https://api.deepseek.com/chat/completions";
  var MODEL = "deepseek-flash";
  var ROUTE = /^https:\/\/prod-yabuli\.qianwen\.com\/v1\/sessions\/(?:([A-Za-z0-9_-]{1,160})\/)?responses(?:\?[^#]*)?$/;
  var TTL = 600000, MAX_SESSIONS = 6, MAX_MESSAGES = 24, MAX_CHARS = 24000;
  var req = typeof $request !== "undefined" ? $request : null;
  var completed = false, timer = null;
  var nativeModel = "qwenapp-apple-tqa";
  var SOURCE_MARKER = "【DeepSeek · AIES】";
  function log(code) { console.log("[AIES V1] " + code); }
  function finish(result) {
    if (completed) return;
    completed = true;
    if (timer !== null) clearTimeout(timer);
    try { $done(result); } catch (_) { log("RESPONSE_SUBMIT_FAILED"); }
  }
  function reject(code) {
    log(code);
    finish({response:{status:502,headers:{"Content-Type":"application/json","Cache-Control":"no-store"},body:JSON.stringify({error:"AIES: " + code})}});
  }
  function header(name) {
    var h = req.headers || {};
    var k = Object.keys(h).find(function (x) { return x.toLowerCase() === name; });
    return k ? String(h[k]) : "";
  }
  function read(key) {
    try { return $persistentStore.read(key); } catch (_) { return null; }
  }
  function uuid() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){
      var r = Math.floor(Math.random()*16);
      return (c === "x" ? r : (r&3)|8).toString(16);
    });
  }
  // Observe only a bounded schema contract; never include raw requests, values,
  // schema descriptions, defaults, examples, enum members, headers or model text.
  function contractName(k) {
    return typeof k==="string" && /^[A-Za-z_][A-Za-z0-9_.-]{0,47}$/.test(k) &&
      !/(?:token|password|authorization|credential|secret|api.?key|cookie|phone|email|address|account|device|session|user.?id|identifier)/i.test(k) &&
      !/^(?:constructor|prototype|__proto__)$/i.test(k) ? k : "[redacted]";
  }
  function contractType(spec) {
    var allowed=["object","array","string","number","integer","boolean","null"];
    if(!spec||typeof spec!=="object")return "?";
    var types=Array.isArray(spec.type)?spec.type:[spec.type];
    return types.filter(function(t){return allowed.indexOf(t)>=0;}).join("|")||"?";
  }
  function contractShape(spec,depth) {
    if(!spec||typeof spec!=="object") return {type:"?"};
    var result={type:contractType(spec)};
    ["minItems","maxItems","minLength","maxLength","minProperties","maxProperties"].forEach(function(k){
      if(Number.isInteger(spec[k])&&spec[k]>=0&&spec[k]<=100000) result[k]=spec[k];
    });
    if(Array.isArray(spec.enum)) result.enumCount=Math.min(spec.enum.length,1000);
    if(Object.prototype.hasOwnProperty.call(spec,"const")) result.hasConst=true;
    if(typeof spec.additionalProperties==="boolean") result.additionalProperties=spec.additionalProperties;
    ["anyOf","oneOf","allOf"].forEach(function(k){if(Array.isArray(spec[k]))result[k]=spec[k].slice(0,6).map(contractType);});
    if(depth<2 && spec.items && typeof spec.items==="object") result.items=contractShape(spec.items,depth+1);
    if(depth<2 && spec.properties && typeof spec.properties==="object"){
      var req=Array.isArray(spec.required)?spec.required:[];
      result.properties=Object.keys(spec.properties).slice(0,12).map(function(k){
        return {key:contractName(k),required:req.indexOf(k)>=0,shape:contractShape(spec.properties[k],depth+1)};
      });
    }
    return result;
  }
  function logContract(key,schema,props,required) {
    try {
      log("SCHEMA_CONTRACT "+JSON.stringify({
        contentKey:contractName(key),
        type:contractType(schema),
        strictProperties:schema.additionalProperties===false,
        required:required.slice(0,40).map(contractName),
        propertyCount:Object.keys(props).length
      }));
      // One line per top-level field to avoid truncation by the log viewer.
      Object.keys(props).slice(0,24).forEach(function(k){
        log("SCHEMA_FIELD "+JSON.stringify({
          key:contractName(k),
          required:required.indexOf(k)>=0,
          shape:contractShape(props[k],0)
        }));
      });
    } catch (_) { log("SCHEMA_CONTRACT_UNAVAILABLE"); }
  }
  function parse(raw) {
    var b = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!b || typeof b !== "object" || !Array.isArray(b.input)) throw Error("INVALID_INPUT");
    var group = String((b.configuration||{}).response_configuration_group_id||"");
    var fmt = (b.response_format||{}).json_schema||{};
    var ua = header("user-agent");
    var vision = /^VisualIntelligence\b/i.test(ua) || /visualintelligence/i.test(group);
    var writing = /^WritingTools\b/i.test(ua) || /^compose/i.test(group) || (fmt.content_property === "body" && /^Siri\b/i.test(ua));
    var chat = /^Siri\b/i.test(ua) || /^siri\./i.test(group);
    if (!writing && !chat && !vision) throw Error("UNSUPPORTED_CLIENT");
    if (vision) throw Error("VISION_NOT_SUPPORTED");
    if (writing && group && !/^compose/i.test(group) && fmt.content_property !== "body") throw Error("UNSUPPORTED_WRITING");
    var schema = fmt.schema && typeof fmt.schema === "object" ? fmt.schema : {};
    var props = schema.properties && typeof schema.properties === "object" ? schema.properties : {};
    var required = Array.isArray(schema.required) ? schema.required : [];
    var key = typeof fmt.content_property === "string" && fmt.content_property ? fmt.content_property : (writing ? "body" : "content");
    // Siri-LLM derives the response content property from the actual request.
    // Do not assume Siri must always name it "content" or require only three fields.
    if (!fmt.content_property && Object.keys(props).length && !Object.prototype.hasOwnProperty.call(props,key)) {
      var candidates = ["content","body","answer","text","response","result"].filter(function(k){return Object.prototype.hasOwnProperty.call(props,k);});
      if (candidates.length) key=candidates[0];
    }
    function safeField(k) {
      return typeof k==="string" && /^[A-Za-z_][A-Za-z0-9_.-]{0,79}$/.test(k) && !/^(?:__proto__|constructor|prototype)$/i.test(k);
    }
    if (!safeField(key) || /^(refinements|suggestions|summary)$/i.test(key)) throw Error("UNSUPPORTED_CONTENT_KEY");
    // Explicitly declared required metadata is handled locally, not sent to DeepSeek.
    // Never synthesize a tool call, credential or action or copy arbitrary request data.
    if (required.length>40 || required.some(function(k){return !safeField(k) || /(?:tool|action|credential|token|password|authorization)/i.test(k);})) throw Error("UNSUPPORTED_REQUIRED_FIELD");
    if (schema.additionalProperties===false && Object.keys(props).length && !Object.prototype.hasOwnProperty.call(props,key)) throw Error("CONTENT_KEY_NOT_DECLARED");
    if (props[key] && props[key].type && props[key].type!=="string" && !(Array.isArray(props[key].type)&&props[key].type.indexOf("string")>=0)) throw Error("CONTENT_NOT_TEXT");
    if (fmt.content_property && key!=="content") log("SCHEMA_DYNAMIC_CONTENT_KEY");
    if (required.some(function(k){return [key,"refinements","suggestions","summary"].indexOf(k)<0;})) log("SCHEMA_REQUIRED_METADATA");
    logContract(key,schema,props,required);
    var messages = [];
    b.input.forEach(function(item){
      if (!item || item.type !== "message" || !item.message) throw Error("UNSUPPORTED_ITEM");
      var m = item.message;
      if (m.role !== "user" && m.role !== "assistant") throw Error("UNSUPPORTED_ROLE");
      var parts = typeof m.content === "string" ? [{text:m.content}] : m.content;
      if (!Array.isArray(parts) || !parts.length) throw Error("INVALID_CONTENT");
      var text = parts.map(function(p){
        if (!p || (p.type && p.type !== "text") || typeof p.text !== "string") throw Error("NON_TEXT_INPUT");
        return p.text;
      }).join("\n").trim();
      if (!text) return;
      if (m.role === "assistant") {
        try {
          var decoded = JSON.parse(text);
          if (decoded && typeof decoded.content === "string" && Array.isArray(decoded.suggestions)) text = decoded.content;
          else if (decoded && typeof decoded[key] === "string" && (Array.isArray(decoded.refinements) || Array.isArray(decoded.suggestions) || typeof decoded.summary === "string" || decoded[key].indexOf(SOURCE_MARKER)===0)) text = decoded[key];
        } catch (_) {}
        if (text.indexOf(SOURCE_MARKER) === 0) text = text.slice(SOURCE_MARKER.length).trim();
      } else if (!writing) {
        // Remove only a leading invocation phrase; do not change a question about Qwen.
        var cleaned = text.replace(/^\s*(?:嘿|hey|hi)\s*siri[，、,\s]*/i,"")
          .replace(/^\s*(?:请向(?:通义)?千问发送|(?:请|帮我|麻烦)?(?:问问|问一下|问下|问|询问|请教|让|叫|用)(?:通义)?千问(?:一下|吧)?)[，、,:：\s]*/,"").trim();
        if (cleaned) text = cleaned;
      }
      messages.push({role:m.role,content:text});
    });
    if (!messages.length || messages[messages.length-1].role !== "user") throw Error("EMPTY_INPUT");
    if (messages.reduce(function(n,m){return n+m.content.length;},0)>MAX_CHARS) throw Error("INPUT_TOO_LARGE");
    return {writing:writing,key:key,messages:messages,schema:schema,props:props,required:required};
  }
  function sessions() {
    try {
      var v = JSON.parse(read(HISTORY)||"[]");
      return Array.isArray(v) ? v.filter(function(e){
        return e && /^sess_[A-Za-z0-9_-]+$/.test(e.id) && typeof e.t==="number" &&
          Date.now()-e.t>=0 && Date.now()-e.t<TTL && Array.isArray(e.messages) &&
          e.messages.length<=MAX_MESSAGES && e.messages.every(function(m){return m && (m.role==="user" || m.role==="assistant") && typeof m.content==="string";});
      }) : [];
    } catch (_) { return []; }
  }
  function lookup(id, writing) {
    return sessions().find(function(e){return e.id===id && e.writing===writing;});
  }
  function remember(id, writing, messages) {
    var list = messages.slice(-MAX_MESSAGES);
    while (list.length && (list[0].role !== "user" || list.reduce(function(n,m){return n+m.content.length;},0)>MAX_CHARS)) list.shift();
    var all = sessions().filter(function(e){return e.id!==id;});
    if (list.length) all.push({id:id,writing:writing,t:Date.now(),messages:list});
    try {
      if (!$persistentStore.write(JSON.stringify(all.slice(-MAX_SESSIONS)),HISTORY)) log("HISTORY_WRITE_FAILED");
    } catch (_) { log("HISTORY_WRITE_FAILED"); }
  }
  function bounded(messages) {
    var list = messages.slice(-MAX_MESSAGES);
    while (list.length>1 && (list[0].role!=="user" || list.reduce(function(n,m){return n+m.content.length;},0)>MAX_CHARS)) list.shift();
    return list;
  }
  function encode(id, resumed, format, answer, refinements, summary) {
    var now = Math.floor(Date.now()/1000);
    var rid = "resp_"+uuid().replace(/-/g,""), cid = "choice_"+uuid();
    var base = "session.response", choices = base+".choices[]", items = choices+".items[]", content = items+".message.content[]";
    var frames = [];
    function frame(name,payload) {
      var data = {}; data[name] = payload; data.type = name;
      frames.push("event: "+name+"\ndata: "+JSON.stringify(data)+"\n\n");
    }
    function atom(value){ return {text:{annotations:[],value:value},type:"text"}; }
    function message(parts){ return {type:"message",message:{role:"assistant",content:parts}}; }
    var continuation = "https://chat.deepseek.com";
    if (!resumed) frame("session.created",{expires_at:now+600,expires_after:{seconds:600,anchor:"last_active_at"},last_active_at:now,created_at:now,id:id,object:"session"});
    frame(base+".created",{notices:[],session_id:id,created_at:now,model:nativeModel,id:rid,choices:[],object:base});
    frame(choices+".added",{index:0,choice:{output:[],id:cid,continue_url:continuation,status:"incomplete"}});
    frame(items+".added",{choice_index:0,item:message([]),index:0});
    frame(content+".added",{item_index:0,choice_index:0,index:0,content:atom("")});
    // Emit the response contract actually advertised by the client.
    // iOS 27.3/noRTI observed 2026-12-17: content + summary +
    // isRequestingUserInput (boolean|null), additionalProperties=false.
    // A final model answer is not requesting input: explicitly false, not null.
    var fields=format.props||{}, required=format.required||[];
    var strict=Boolean(format.schema && format.schema.additionalProperties===false && Object.keys(fields).length);
    var known=Object.create(null);
    known.summary=summary;
    known.isRequestingUserInput=false;
    known.suggestions=["","",""];
    known.refinements=refinements;
    known.title=summary;
    var meta=Object.create(null);
    var defaults=format.writing?["refinements"]:["suggestions","summary"];
    if(Object.prototype.hasOwnProperty.call(fields,"isRequestingUserInput")||
       required.indexOf("isRequestingUserInput")>=0) defaults.push("isRequestingUserInput");
    // Required keys first; only recognized metadata. Omit undeclared
    // suggestions and all other extras when additionalProperties=false.
    required.concat(defaults).forEach(function(k){
      if(k===format.key || Object.prototype.hasOwnProperty.call(meta,k))return;
      if(strict&&!Object.prototype.hasOwnProperty.call(fields,k)) {
        if(required.indexOf(k)>=0)throw Error("SCHEMA_REQUIRED_UNDECLARED");
        return;
      }
      if(!Object.prototype.hasOwnProperty.call(known,k)) {
        if(required.indexOf(k)>=0)throw Error("SCHEMA_REQUIRED_UNKNOWN");
        return;
      }
      var spec=fields[k]||{}, val=known[k];
      var kind=Array.isArray(val)?"array":typeof val;
      var types=Array.isArray(spec.type)?spec.type:[spec.type];
      if((spec.type&&types.indexOf(kind)<0)||
         (Object.prototype.hasOwnProperty.call(spec,"const")&&spec.const!==val)||
         (Array.isArray(spec.enum)&&spec.enum.indexOf(val)<0)) {
        if(required.indexOf(k)>=0)throw Error("SCHEMA_METADATA_TYPE_INVALID");
        return;
      }
      meta[k]=val;
    });
    var prefix = "{"+JSON.stringify(format.key)+":\"";
    var suffix = "\""+Object.keys(meta).map(function(k){
      return ", "+JSON.stringify(k)+":"+JSON.stringify(meta[k]);
    }).join("")+"}";
    var chars = Array.from(answer);
    var full = "";
    function delta(part) {
      full += part;
      frame(content+".text.value.delta",{item_index:0,choice_index:0,content_index:0,delta:part});
    }
    for(var i=0;i<chars.length;i+=40) {
      var chunk = chars.slice(i,i+40).join("");
      delta((i===0?prefix:"")+JSON.stringify(chunk).slice(1,-1));
    }
    if(!chars.length) delta(prefix);
    delta(suffix);
    // Validate concatenation without retaining/logging the answer.
    var check = JSON.parse(full);
    if (check[format.key] !== answer) throw Error("SSE_PAYLOAD_INVALID");
    var missing=required.filter(function(k){return !Object.prototype.hasOwnProperty.call(check,k);});
    var extra=strict?Object.keys(check).filter(function(k){return !Object.prototype.hasOwnProperty.call(fields,k);}):[];
    if(missing.length || extra.length) {
      if(missing.length)log("SCHEMA_OUTPUT_MISSING "+JSON.stringify(missing.slice(0,40).map(contractName)));
      if(extra.length)log("SCHEMA_OUTPUT_EXTRA "+JSON.stringify(extra.slice(0,40).map(contractName)));
      throw Error("SCHEMA_OUTPUT_INVALID");
    }
    log("SCHEMA_OUTPUT_VALID "+JSON.stringify(Object.keys(check).map(contractName)));
    frame(content+".text.value.done",{item_index:0,choice_index:0,content_index:0,value:full});
    frame(content+".done",{item_index:0,choice_index:0,index:0,content:atom(full)});
    var output = message([atom(full)]);
    frame(items+".done",{choice_index:0,item:output,index:0});
    var terminal = {output:[output],moderation:[],id:cid,continue_url:continuation,status:"completed"};
    frame(choices+".completed",{index:0,choice:terminal});
    frame(choices+".done",{index:0,choice:terminal});
    frame(base+".done",{notices:[],session_id:id,created_at:Math.floor(Date.now()/1000),model:nativeModel,id:rid,choices:[terminal],object:base});
    return frames.join("");
  }
  function answer(id,resumed,format,text,refs,summary,code) {
    if (completed) return;
    log(code);
    var body;
    try {
      body = encode(id,resumed,format,text,refs,summary);
    } catch (_) {
      return reject("SSE_BUILD_FAILED");
    }
    log("SSE_READY");
    log("RESPONSE_SUBMIT");
    finish({response:{status:200,headers:{"Content-Type":"text/event-stream; charset=utf-8","Cache-Control":"no-cache"},body:body}});
  }
  try {
    var match=req && ROUTE.exec(String(req.url||""));
    if (!match) return finish({});
    log("REQUEST_ENTER");
    log("VERSION_105");
    if (String(req.method||req.httpMethod||"").toUpperCase()!=="POST") return reject("UNSUPPORTED_METHOD");
    var format=parse(req.body);
    log(format.writing ? "SCENE_WRITING" : "SCENE_SIRI");
    var resumed=Boolean(match[1]), id=match[1]||"sess_"+uuid();
    log(resumed ? "SESSION_FOLLOWUP" : "SESSION_INITIAL");
    var current=format.messages, past=resumed?lookup(id,format.writing):null;
    var full=current.some(function(m){return m.role==="assistant";})?current:bounded((past?past.messages:[]).concat(current));
    var summary=Array.from(current[current.length-1].content.split("\n")[0].trim()).slice(0,20).join("")||"对话";
    var refs=["精炼表达","调整语气","优化结构"];
    function error(code,display){answer(id,resumed,format,"DeepSeek："+display,refs,"DeepSeek · AIES",code);}
    // Never use another session's history. An incomplete/expired session starts with the current question only.
    if (resumed && !past && !current.some(function(m){return m.role==="assistant";})) log("CONTEXT_UNAVAILABLE_CURRENT_TURN_ONLY");
    var key=String(read(KEY)||"").trim();
    if (!/^sk-[A-Za-z0-9_-]{12,}$/.test(key)) return error("KEY_NOT_CONFIGURED","请先在 Shadowrocket 本地配置 API Key。");
    var sys=format.writing?
      "你是写作助手。按用户要求撰写或修改文字，不输出闲聊。只输出正文，不加标题以外的解释。":
      "你是 DeepSeek，通过 Siri 为用户回答问题。使用用户的语言，准确简洁。你无法直接操作设备或使用未提供的工具。";
    log("MODEL_REQUEST_START");
    var requestBody={model:MODEL,thinking:{type:"disabled"},stream:false,max_tokens:format.writing?4096:1200,messages:[{role:"system",content:sys}].concat(full)};
    var seconds=format.writing?55:25;
    timer=setTimeout(function(){error("MODEL_TIMEOUT","请求超时，请稍后再试。");},seconds*1000);
    $httpClient.post({url:API,headers:{"Content-Type":"application/json","Authorization":"Bearer "+key},body:JSON.stringify(requestBody),timeout:seconds},function(err,resp,raw){
      if(completed)return;
      try {
        if(err) return error("NETWORK_ERROR","网络请求失败，请检查代理网络。");
        var status=Number(resp&&(resp.status||resp.statusCode));
        if(status!==200) return error("HTTP_"+(status>=100&&status<=599?status:"ERROR"),status===401?"API Key 无效。":status===402?"API 余额不足。":status===429?"请求过于频繁。":"模型服务暂不可用。");
        var result=JSON.parse(raw),choice=result&&result.choices&&result.choices[0];
        var text=choice&&choice.message&&choice.message.content;
        if(typeof text!=="string"||!text.trim()||["stop","length"].indexOf(choice.finish_reason)<0) return error("INVALID_MODEL_REPLY","模型未返回有效文本。");
        text=text.trim();
        remember(id,format.writing,full.concat([{role:"assistant",content:text}]));
        answer(id,resumed,format,SOURCE_MARKER+"\n"+text,refs,summary,choice.finish_reason==="length"?"DEEPSEEK_OK_TRUNCATED":"DEEPSEEK_OK");
      } catch (_) { error("MODEL_RESPONSE_ERROR","无法解析模型响应。"); }
    });
  } catch(e) {
    // Fixed error codes only; never print raw input, credentials, URLs or upstream responses.
    var known=["INVALID_INPUT","UNSUPPORTED_CLIENT","VISION_NOT_SUPPORTED","UNSUPPORTED_WRITING","UNSUPPORTED_SCHEMA","UNSUPPORTED_CONTENT_KEY","UNSUPPORTED_REQUIRED_FIELD","CONTENT_KEY_NOT_DECLARED","CONTENT_NOT_TEXT","UNSUPPORTED_ITEM","UNSUPPORTED_ROLE","INVALID_CONTENT","NON_TEXT_INPUT","EMPTY_INPUT","INPUT_TOO_LARGE"];
    reject(known.indexOf(e.message)>=0?e.message:"REQUEST_ERROR");
  }
})();
