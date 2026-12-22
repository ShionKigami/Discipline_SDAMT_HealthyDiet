# Запуск Android-версии Smart Nutrition

Нативный проект находится в `mobile/android` (React Native 0.73.6, package `com.smartnutrition`,
имя приложения «Smart Nutrition»). Создан из официального шаблона RN 0.73.6, в репозиторий
пока не коммитился.

## Что уже настроено

- `mobile/android` — Gradle-проект (compileSdk/targetSdk 34, minSdk 21, Hermes, Kotlin 1.8.0).
- `mobile/src/services/api/client.ts` — для Android/iOS по умолчанию используется облачный
  backend SnapDeploy: `https://discipline-sdamt-healthydiet-3ae15.containers.snapdeploy.app/api`.
  Для веба (dev) остался `http://localhost:3000/api`.
- `mobile/src/database/index.ts` — на устройстве WatermelonDB работает через SQLiteAdapter
  в режиме bridge (`jsi: false`) — надёжнее на старой архитектуре RN 0.73.
- `mobile/babel.config.js` — плагин `react-native-web` включается только для web-сборки
  (webpack передаёт `envName: 'web'`), чтобы не ломать нативный Metro-бандл.
- Версии нативных библиотек зафиксированы под RN 0.73:
  `react-native-gesture-handler@2.14.0`, `react-native-screens@3.27.0`,
  `react-native-safe-area-context@4.7.4`, `@react-native-async-storage/async-storage@1.21.0`.
- Проверено: Metro-бандл под Android собирается (`react-native bundle --platform android`),
  typecheck, web-сборка и 30 тестов mobile проходят.

## Что нужно установить для сборки APK

На компьютере сейчас нет JDK и Android SDK. Проще всего установить **Android Studio**
(она включает JDK 17 и Android SDK):

1. Скачайте Android Studio с https://developer.android.com/studio и установите со стандартными
   компонентами (Android SDK, Platform-Tools, Android SDK Platform 34, Build-Tools 34.0.0,
   NDK 25.1.8937393, CMake).
2. В Android Studio: **Device Manager** → создайте виртуальное устройство (эмулятор)
   или подключите телефон с включённой отладкой по USB.
3. Пропишите переменную окружения `ANDROID_HOME` = `%LOCALAPPDATA%\Android\Sdk`
   (обычно Android Studio подставляет её сама в `local.properties`).

## Запуск

Из папки `mobile`:

```bash
npm run android
```

или вручную:

```bash
cd android
gradlew.bat assembleDebug
```

Отдельный JS-бандл можно проверить без Android SDK:

```bash
npx react-native bundle --platform android --dev false --entry-file index.js ^
  --bundle-output build/android/index.android.bundle --assets-dest build/android/assets
```

APK после сборки: `mobile/android/app/build/outputs/apk/debug/app-debug.apk`.

## Подключение к локальному backend (опционально)

Если нужно ходить не в облако, а на локальный `http://localhost:3000/api`:

- для эмулятора адрес компьютера — `http://10.0.2.2:3000/api`;
- для реального телефона — `http://<IP-компьютера>:3000/api` (одна Wi-Fi сеть)
  либо `adb reverse tcp:3000 tcp:3000` и `http://localhost:3000/api`.

Адрес задаётся в `mobile/src/services/api/client.ts` (константа `NATIVE_API_URL`).

## Известные ограничения первой сборки

- Release-сборка в шаблоне подписана debug-keystore — для публикации понадобится свой ключ.
- Сканер штрих-кодов в приложении пока реализован ручным вводом кода.
- Бесплатный backend SnapDeploy засыпает после ~15 минут простоя: первое открытие
  после сна занимает 60–90 секунд.
