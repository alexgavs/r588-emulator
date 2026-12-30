# Samsonix R588 / R688 simulator

Interactive demo of the dash camera and of its app, Samsonix Pro Cam: ignition, impacts of different strength, battery voltage,
parking time-lapse, sleep, and the clips on the memory card. Hebrew, Russian and English.

- `levels.js`: levels, lists and defaults of the camera (generated)
- `sim.js`: the car (key, voltage, hits) acts at once; the camera only reads it, and its own button. No page code. Tests: `node --test`
- `tour.js`: the four guided scenarios, played on the same logic
- `app.js`, `text.js`, `style.css`, `index.html`: the page
- `media/`: computer-made pictures of a street that does not exist; `audio/`: the camera's Hebrew prompts

Run it: `python3 -m http.server 8588 --bind 127.0.0.1`, then open http://127.0.0.1:8588/
