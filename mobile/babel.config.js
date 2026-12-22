module.exports = (api) => {
  const isWeb = api.env('web');
  return {
    presets: ['@react-native/babel-preset'],
    plugins: [
      ['@babel/plugin-proposal-decorators', { legacy: true }],
      ['@babel/plugin-transform-class-properties', { loose: true }],
      ...(isWeb ? ['react-native-web'] : []),
    ],
  };
};
