/* Firmware number of the simulator and the impact levels, lists and factory settings of that firmware. Made by a script from the camera's released software; do not edit. */
(function (root) {
  const LEVELS = {"firmware":"1.0.2.7.20270107","thresholds":[40000,31000,24000,18000,12000],"lists":{"loop":["1MIN","3MIN","5MIN"],"driving":["OFF","1","2","3","4","5"],"parking":["OFF","LOW","MIDDLE","HIGH"],"lapse":["OFF","15MIN","12H","24H"],"battery":["11.8V","12.0V","12.2V"],"volume":["MUTE","LOW","MIDDLE","HIGH"]},"defaults":{"loop":"1MIN","volume":"MIDDLE","rate":"3fps","resolution":"2K+1080P","driving":"2","parking":"MIDDLE","lapse":"OFF","battery":"12.0V"},"sum":"921c003f2de6525b"};
  if (typeof module !== 'undefined' && module.exports) module.exports = LEVELS; else root.CameraLevels = LEVELS;
})(typeof window === 'undefined' ? globalThis : window);
