/* Execute locally to clear the stored DeepSeek Key and v1 session history. Never print either. */
'use strict';
(function () {
  if (typeof $persistentStore === 'undefined' || !$persistentStore ||
      typeof $persistentStore.write !== 'function') {
    throw new Error('Persistent store unavailable');
  }
  $persistentStore.write('', 'SAIRS_DEEPSEEK_API_KEY');
  $persistentStore.write('[]', 'AIES_V1_LOCAL_SESSIONS');
  if (typeof $done === 'function') $done();
})();
