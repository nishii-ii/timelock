
import "./style.css";
import Matter from "matter-js";
import "./testSupabase.js";
import { showAuthScreen } from "./auth.js";


const {
  Engine,
  Render,
  Runner,
  Bodies,
  Composite,
  Body
} = Matter;

// MAIN WEBSITE
document.querySelector("#app").innerHTML = `
  <div class="space-background"></div>

  <div class="stars stars-one"></div>
  <div class="stars stars-two"></div>

  <div class="physics-layer" id="physics-layer"></div>

  <main class="intro-screen" id="intro-screen">

    <nav class="top-nav">
      <div class="nav-brand">
        <span class="brand-symbol">✦</span>
        TIMELOCK
      </div>
      <span class="nav-caption">A UNIVERSE OF MEMORIES</span>
    </nav>

    <section class="hero">

      <div class="eyebrow">
        <span class="eyebrow-dot"></span>
        YOUR PERSONAL MEMORY UNIVERSE
      </div>

      <div class="portal-container">

        <div class="portal-glow"></div>
        <div class="portal-orbit orbit-one"></div>
        <div class="portal-orbit orbit-two"></div>
        <div class="portal-orbit orbit-three"></div>

        <div class="portal">
          <div class="portal-inner">
            <div class="portal-star">✧</div>
          </div>
        </div>

        <span class="floating-star star-a">✦</span>
        <span class="floating-star star-b">✧</span>
        <span class="floating-star star-c">✦</span>
        <span class="floating-star star-d">✧</span>

      </div>

      <div class="hero-content">

        <p class="hero-small">EVERY MOMENT HAS A PLACE</p>

        <h1>
          Your memories.<br />
          <span>Your universe.</span>
        </h1>

        <p class="hero-description">
          A little space for the letters you keep,
          the moments you cherish, and the memories
          you want to meet again someday.
        </p>

        <button class="enter-button" id="enter-button">
          <span>Enter your universe</span>
          <span class="button-arrow">↗</span>
        </button>

        <p class="enter-hint">
          <span>✦</span> CLICK ANYWHERE TO BEGIN
        </p>

      </div>

    </section>

    <footer class="intro-footer">
      <span>MADE OF MEMORIES & STARDUST</span>
      <span>EST. 2026</span>
    </footer>

  </main>

  <main class="welcome-screen" id="welcome-screen">

    <div class="welcome-content">

      <div class="welcome-icon">✧</div>

      <p class="hero-small">YOU MADE IT</p>

      <h1>
        Welcome to your <span>universe.</span>
      </h1>

      <p>
        Every little memory has a place here.
        Your journey with TIMELOCK begins now.
      </p>

      <div class="coming-soon">
        YOUR UNIVERSE IS TAKING SHAPE ✦
      </div>

    </div>

  </main>
`;

// ELEMENTS
const introScreen = document.querySelector("#intro-screen");
const welcomeScreen = document.querySelector("#welcome-screen");
const physicsLayer = document.querySelector("#physics-layer");
const enterButton = document.querySelector("#enter-button");

let hasEntered = false;


// GRAVITY ANIMATION
function createGravityEffect(clickX, clickY) {

  const width = window.innerWidth;
  const height = window.innerHeight;

  const engine = Engine.create();

  engine.gravity.y = 0.75;

  const render = Render.create({

    element: physicsLayer,

    engine: engine,

    options: {
      width: width,
      height: height,
      wireframes: false,
      background: "transparent",
      pixelRatio: Math.min(
        window.devicePixelRatio || 1,
        2
      )
    }

  });

  const runner = Runner.create();

  const colors = [
    "#D7B5FF",
    "#F4A9E8",
    "#B58AFF",
    "#F9D5FA",
    "#A88BFF",
    "#FFFFFF"
  ];

  // PARTICLES START FROM THE CLICK POSITION
  const centerX = clickX;
  const centerY = clickY;

  for (let i = 0; i < 130; i++) {

    const angle = Math.random() * Math.PI * 2;

    const speed = 5 + Math.random() * 15;

    const radius = 2 + Math.random() * 5;

    const particle = Bodies.circle(

      centerX,
      centerY,
      radius,

      {
        restitution: 0.85,
        friction: 0.01,

        render: {
          fillStyle: colors[
            Math.floor(Math.random() * colors.length)
          ]
        }

      }

    );

    // EXPLOSION MOVEMENT
    Body.setVelocity(particle, {

      x: Math.cos(angle) * speed,

      y: Math.sin(angle) * speed

    });

    Composite.add(engine.world, particle);

  }

  // START PHYSICS
  Render.run(render);

  Runner.run(runner, engine);

  // CLEAN UP AFTER ANIMATION
  setTimeout(() => {

    Render.stop(render);

    Runner.stop(runner);

    Composite.clear(engine.world, false);

    Engine.clear(engine);

    render.canvas.remove();

  }, 4500);

}


// CLICK ANYWHERE TO ENTER
introScreen.addEventListener("click", (event) => {

  // PREVENT MULTIPLE ANIMATIONS
  if (hasEntered) return;

  hasEntered = true;

  enterButton.disabled = true;

  // GET EXACT CLICK POSITION
  const clickX = event.clientX;

  const clickY = event.clientY;

  // START THE TRANSITION
  document.body.classList.add("entering");

  // START GRAVITY FROM CLICK POSITION
  createGravityEffect(clickX, clickY);

  // OPEN NEXT SCREEN
  setTimeout(() => {

  document.body.classList.add("entered");

  showAuthScreen();

}, 1100);
});