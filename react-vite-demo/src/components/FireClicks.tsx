import { useEffect } from 'react'

const colours = ['#ffd166', '#ff8a14', '#e8490b', '#b3240a']

// Throws a burst of embers wherever a button is clicked
export default function FireClicks() {
  useEffect(() => {
    function burst(e: MouseEvent) {
      const button = (e.target as Element).closest('button, .btn')
      if (!button || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      // A keyboard "click" has no pointer position, so use the middle of the button
      const box = button.getBoundingClientRect()
      const x = e.detail ? e.clientX : box.left + box.width / 2
      const y = e.detail ? e.clientY : box.top + box.height / 2

      for (let i = 0; i < 18; i++) {
        const ember = document.createElement('span')
        const size = 5 + Math.random() * 8
        ember.className = 'ember'
        ember.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size * 1.5}px;background:${colours[i % colours.length]}`
        document.body.append(ember)

        const drift = (Math.random() - 0.5) * 110
        const rise = 35 + Math.random() * 75 // flames go up
        ember.animate(
          [
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
            { transform: `translate(calc(-50% + ${drift}px), calc(-50% - ${rise}px)) scale(0.2)`, opacity: 0 },
          ],
          { duration: 450 + Math.random() * 350, easing: 'ease-out' },
        ).onfinish = () => ember.remove()
      }
    }

    // Capture phase: runs even if the button disappears because of the click
    document.addEventListener('click', burst, true)
    return () => document.removeEventListener('click', burst, true)
  }, [])

  return null
}
