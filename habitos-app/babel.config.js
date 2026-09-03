module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          alias: { "@": "./src" },
          extensions: [".ts", ".tsx", ".js", ".jsx", ".json"],
        },
      ],
      // Reanimated 4 mueve su transformador a react-native-worklets. Va al
      // final: el plugin tiene que ver el codigo ya resuelto por los demas.
      "react-native-worklets/plugin",
    ],
  };
};
