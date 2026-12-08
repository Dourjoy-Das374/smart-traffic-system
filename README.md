# Smart Traffic Management System

A prototype that gives each road green time based on its vehicle count.

## Features
- Dashboard for four roads
- Green time = 10 s + 60 s × (road vehicles ÷ total vehicles)
- Animated signal lights
- Simulation comparing fixed and smart timing

## How to run
1. Install Node.js
2. Download server.js and index.html into one folder
3. Run: node server.js
4. Open http://localhost:3000

## Note
Vehicle counts are entered by hand. Results come from a simulation with assumed traffic rates. Sensor support is planned.
