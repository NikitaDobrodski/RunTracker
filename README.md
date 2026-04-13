# RunTracker 🏃

Мобильное приложение для трекинга пробежек на Android.

## О проекте

Проект создан для личного использования - контроль пробежек, отслеживание дистанции и маршрута.
Параллельно - практика и изучение React Native с нуля.

## Что умеет

- Показывает текущее местоположение на карте (Google Maps)
- Записывает трек пробежки в реальном времени
- Рисует маршрут красной линией на карте
- Считает дистанцию в километрах
- Фильтрует GPS-шум для точного трека

## Стек

- [React Native](https://reactnative.dev/) + [Expo](https://expo.dev/)
- [react-native-maps](https://github.com/react-native-maps/react-native-maps)
- [expo-location](https://docs.expo.dev/versions/latest/sdk/location/)
- TypeScript

## Запуск

```bash
npm install
npx expo start
```

Сканируй QR-код через Expo Go на Android.

## Статус

В разработке. Планируется: сохранение треков, история пробежек, статистика.