# Samsonix R588 / R688 dash camera simulator

[![The simulator: street, camera and app](media/share.jpg)](https://alexgavs.github.io/r588-emulator/?lang=en)

**[Open the simulator](https://alexgavs.github.io/r588-emulator/?lang=en)**. It runs in your browser on a phone or computer. Nothing to install.

See how the Samsonix R588 and R688 dash cameras and their app, Samsonix Pro Cam, work: driving, parking, impacts of varying
strength, battery voltage, the camera button, and the clips on the memory card.

- Samsonix: [samsonix.co.il](https://samsonix.co.il/)
- Cameras: [R588](https://samsonix.co.il/product/r588) · [R688](https://samsonix.co.il/product/r688)
- Manual: [English](https://samsonix.co.il/en/r588-manual-en) · [עברית](https://samsonix.co.il/r588-manual) · [Русский](https://samsonix.co.il/r588-manual-ru) · [العربية](https://samsonix.co.il/r588-manual-ar)

## עברית

סימולטור של מצלמות הדרך Samsonix R588 ו־R688 ושל האפליקציה Samsonix Pro Cam: נסיעה, חניה, זעזועים בעוצמות שונות, מתח המצבר, הלחצן שעל המצלמה והסרטונים שבכרטיס הזיכרון.

[פתחו את הסימולטור](https://alexgavs.github.io/r588-emulator/?lang=he) · [samsonix.co.il](https://samsonix.co.il/) · [R588](https://samsonix.co.il/product/r588) · [R688](https://samsonix.co.il/product/r688) · [המדריך](https://samsonix.co.il/r588-manual)

## Русский

Симулятор видеорегистраторов Samsonix R588 и R688 и приложения Samsonix Pro Cam: поездка, стоянка, удары разной силы, напряжение аккумулятора, кнопка на камере и записи на карте памяти.

[Открыть симулятор](https://alexgavs.github.io/r588-emulator/?lang=ru) · [samsonix.co.il](https://samsonix.co.il/) · [R588](https://samsonix.co.il/product/r588) · [R688](https://samsonix.co.il/product/r688) · [Инструкция](https://samsonix.co.il/r588-manual-ru)

## For developers

- `levels.js`: levels, lists and defaults of the camera (generated)
- `sim.js`: the car (key, voltage, hits) acts at once; the camera only reads it, and its own button. No page code. Tests: `node --test`
- `tour.js`: the four guided scenarios, played on the same logic
- `app.js`, `text.js`, `style.css`, `index.html`: the page
- `media/`: computer-made pictures of a street that does not exist; `audio/`: the camera's Hebrew prompts

Run it: `python3 -m http.server 8588 --bind 127.0.0.1`, then open http://127.0.0.1:8588/
