import './style.css'

document.querySelector('#app').innerHTML = `
<section id="center">
  <div class="hero">
    <img src="/assets/hero.png" class="base" width="170" height="179">
    <img src="/assets/typescript.svg" class="framework" alt="TypeScript logo"/>
    <img src="/assets/vite.svg" class="vite" alt="Vite logo" />
  </div>
  <div>
    <h1>Get started</h1>
    <p>Edit src/main.js and save to test HMR</p>
  </div>
  <button id="counter" type="button" class="counter"></button>
</section>

<div class="ticks"></div>

<section id="next-steps">
  <div id="docs">
    <svg class="icon" role="presentation" aria-hidden="true"><use href="/icons.svg#documentation-icon"></use></svg>
    <h2>Documentation</h2>
    <p>Your questions, answered</p>
    <ul>
      <li>
        <a href="https://vite.dev/" target="_blank">
          <img class="logo" src="/assets/vite.svg" alt="" />
          Explore Vite
        </a>
      </li>
      <li>
        <a href="https://github.com/vitejs/vite" target="_blank">
          <img class="button-icon" src="/assets/github-mark.svg" alt="">
          GitHub
        </a>
      </li>
    </ul>
  </div>
  <div id="social">
    <svg class="icon" role="presentation" aria-hidden="true"><use href="/icons.svg#social-icon"></use></svg>
    <h2>Connect with us</h2>
    <p>Join the Vite community</p>
    <ul>
      <li><a href="https://chat.vite.dev/" target="_blank"><svg class="button-icon" role="presentation" aria-hidden="true"><use href="/icons.svg#discord-icon"></use></svg>Discord</a></li>
      <li><a href="https://x.com/vite_js" target="_blank"><svg class="button-icon" role="presentation" aria-hidden="true"><use href="/icons.svg#x-icon"></use></svg>X.com</a></li>
    </ul>
  </div>
</section>

<div class="ticks"></div>
<section id="spacer"></section>
`

const counterBtn = document.querySelector('#counter')
if (counterBtn) {
  let counter = 0
  counterBtn.addEventListener('click', () => {
    counter++
    counterBtn.innerHTML = `Count is ${counter}`
  })
  counterBtn.innerHTML = `Count is ${counter}`
}