module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['@react-native/babel-preset'],
    // react-native-reanimated/plugin MUST be last
    plugins: ['react-native-reanimated/plugin'],
  };
};
