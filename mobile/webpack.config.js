const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const webpack = require('webpack');

module.exports = (env, argv = {}) => {
  const mode = argv.mode || 'development';
  const isProd = mode === 'production';
  const apiUrl = process.env.API_URL || 'http://localhost:3000/api';

  return {
    mode,
    entry: path.resolve(__dirname, 'index.web.js'),
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'bundle.[contenthash].js',
      publicPath: isProd ? './' : '/',
      clean: true,
    },
    resolve: {
      alias: {
        '^react-native$': 'react-native-web',
        '@babel/core': path.resolve(__dirname, 'node_modules/@babel/core'),
        '@babel/runtime': path.resolve(__dirname, 'node_modules/@babel/runtime'),
      },
      extensions: [
        '.web.tsx', '.web.ts', '.web.jsx', '.web.js',
        '.tsx', '.ts', '.jsx', '.js',
      ],
      fallback: {
        fs: false,
        path: false,
        crypto: false,
        'better-sqlite3': false,
        'react-native-reanimated': false,
      },
    },
    module: {
      rules: [
        {
          test: /\.(js|jsx|ts|tsx)$/,
          exclude: [
            /node_modules\/(?!(react-native|@react-native|@nozbe|@react-navigation|react-native-web|react-native-gesture-handler|react-native-safe-area-context|react-native-screens|react-native-reanimated)\/)/,
            /webpack-dev-middleware/,
            /webpack-dev-server/,
            /webpack[\\/]hot/,
          ],
          use: {
            loader: 'babel-loader',
            options: {
              cacheDirectory: true,
              cwd: __dirname,
              envName: 'web',
            },
          },
        },
        {
          test: /\.(png|jpe?g|gif|svg)$/,
          type: 'asset/resource',
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.resolve(__dirname, 'public/index.html'),
      }),
      new webpack.DefinePlugin({
        __DEV__: JSON.stringify(!isProd),
        __API_URL__: JSON.stringify(apiUrl),
      }),
    ],
    devServer: {
      port: 3001,
      hot: false,
      liveReload: false,
      historyApiFallback: true,
      static: {
        directory: path.join(__dirname, 'public'),
      },
      client: false,
    },
    performance: {
      hints: false,
    },
  };
};
