/* ==========================================================================
   The Wedding of HP
   ========================================================================== */

;(() => {
  'use strict'

  // ------------------------------------------------------------------------
  // 1. TOAST HELPER
  // ------------------------------------------------------------------------
  const toastEl = document.getElementById('toast')
  let toastTimer = null

  function showToast(message) {
    if (!toastEl) return
    toastEl.textContent = message
    toastEl.classList.add('is-visible')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible')
    }, 2600)
  }

  // ------------------------------------------------------------------------
  // 2. NAMA TAMU DINAMIS DARI URL (?to=Nama+Tamu)
  // ------------------------------------------------------------------------
  const params = new URLSearchParams(window.location.search)
  const guestParam = (params.get('to') || params.get('kepada') || '').trim()
  const coverGuestEl = document.querySelector('.cover-guest')
  const guestNameEl = document.getElementById('guest-name')
  if (guestParam && guestNameEl) {
    guestNameEl.textContent = guestParam
  } else if (coverGuestEl) {
    coverGuestEl.hidden = true
  }

  // ------------------------------------------------------------------------
  // 3. COVER OVERLAY & AUDIO PLAYER
  // ------------------------------------------------------------------------
  const coverEl = document.getElementById('cover')
  const openBtn = document.getElementById('open-invitation-btn')
  const floatingControls = document.getElementById('floating-controls')
  const audioEl = document.getElementById('bg-music')
  const musicToggleBtn = document.getElementById('music-toggle-btn')

  let isPlaying = false

  function updateMusicUI(playing) {
    isPlaying = playing
    musicToggleBtn.classList.toggle('is-playing', playing)
  }

  function tryPlayMusic() {
    if (!audioEl) return
    const src = audioEl.getAttribute('src')
    if (!src) {
      // Belum ada file lagu yang dipasang — tetap jalankan animasi disc sebagai indikator UI
      updateMusicUI(true)
      return
    }
    audioEl
      .play()
      .then(() => updateMusicUI(true))
      .catch(() => updateMusicUI(false))
  }

  let invitationOpened = false

  function openInvitation() {
    if (invitationOpened || !coverEl) return
    invitationOpened = true
    coverEl.classList.add('is-hidden')
    document.body.classList.remove('locked')
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.body.classList.add('is-opened')
    if (floatingControls) floatingControls.hidden = false
    if (typeof updateParallax === 'function') updateParallax()
    tryPlayMusic()
  }

  if (openBtn && coverEl) {
    openBtn.addEventListener('click', openInvitation)
  }

  if (musicToggleBtn && audioEl) {
    musicToggleBtn.addEventListener('click', () => {
      const src = audioEl.getAttribute('src')
      if (!src) {
        updateMusicUI(!isPlaying)
        showToast(isPlaying ? 'Mode musik aktif (pasang file .mp3 di tag <audio>)' : 'Musik dijeda')
        return
      }
      if (isPlaying) {
        audioEl.pause()
        updateMusicUI(false)
      } else {
        tryPlayMusic()
      }
    })
  }

  // ------------------------------------------------------------------------
  // 4. SCROLL REVEAL (IntersectionObserver)
  // ------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('.reveal')
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 }
    )
    revealEls.forEach((el) => observer.observe(el))
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'))
  }

  // ------------------------------------------------------------------------
  // 5. COUNTDOWN TIMER
  // ------------------------------------------------------------------------
  const countdownEl = document.getElementById('countdown')
  const cdDays = document.getElementById('cd-days')
  const cdHours = document.getElementById('cd-hours')
  const cdMinutes = document.getElementById('cd-minutes')
  const cdSeconds = document.getElementById('cd-seconds')

  if (countdownEl) {
    const targetTime = new Date(countdownEl.dataset.date).getTime()

    function updateCountdown() {
      const now = Date.now()
      const diff = Math.max(0, targetTime - now)

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
      const minutes = Math.floor((diff / (1000 * 60)) % 60)
      const seconds = Math.floor((diff / 1000) % 60)

      cdDays.textContent = String(days).padStart(2, '0')
      cdHours.textContent = String(hours).padStart(2, '0')
      cdMinutes.textContent = String(minutes).padStart(2, '0')
      cdSeconds.textContent = String(seconds).padStart(2, '0')
    }

    updateCountdown()
    setInterval(updateCountdown, 1000)
  }

  // ------------------------------------------------------------------------
  // 6. WEDDING GIFT TOGGLE & COPY REKENING
  // ------------------------------------------------------------------------
  const toggleGiftBtn = document.getElementById('toggle-gift-btn')
  const giftDrawer = document.getElementById('gift-drawer')
  const giftBtnText = document.getElementById('gift-btn-text')

  if (toggleGiftBtn && giftDrawer) {
    toggleGiftBtn.addEventListener('click', () => {
      const isHidden = giftDrawer.hidden
      giftDrawer.hidden = !isHidden
      toggleGiftBtn.setAttribute('aria-expanded', String(isHidden))
      giftBtnText.textContent = isHidden ? 'TUTUP' : 'KIRIM GIFT'
    })
  }

  document.querySelectorAll('.btn-copy-rek').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || ''
      try {
        await navigator.clipboard.writeText(text)
        showToast('Nomor rekening berhasil disalin!')
      } catch {
        // Fallback jika clipboard API diblokir
        const temp = document.createElement('textarea')
        temp.value = text
        document.body.appendChild(temp)
        temp.select()
        document.execCommand('copy')
        document.body.removeChild(temp)
        showToast('Nomor rekening berhasil disalin!')
      }
    })
  })

  // ------------------------------------------------------------------------
  // 7. GALLERY LIGHTBOX
  // ------------------------------------------------------------------------
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'))
  const lightbox = document.getElementById('lightbox')
  const lightboxCounter = document.getElementById('lightbox-counter')
  const lightboxImg = document.getElementById('lightbox-img')
  const lightboxCaption = document.getElementById('lightbox-caption')
  const lightboxClose = document.getElementById('lightbox-close')
  const lightboxPrev = document.getElementById('lightbox-prev')
  const lightboxNext = document.getElementById('lightbox-next')

  let currentGalleryIdx = 0

  function renderLightbox(index) {
    const total = galleryItems.length
    currentGalleryIdx = (index + total) % total
    const item = galleryItems[currentGalleryIdx]
    const imgEl = item.querySelector('img')
    lightboxCounter.textContent = `${currentGalleryIdx + 1} / ${total}`
    if (lightboxImg && imgEl) {
      lightboxImg.src = imgEl.getAttribute('src') || ''
      lightboxImg.alt = imgEl.getAttribute('alt') || ''
    }
    lightboxCaption.textContent = item.dataset.caption || ''
  }

  function openLightbox(index) {
    renderLightbox(index)
    lightbox.hidden = false
  }

  function closeLightbox() {
    lightbox.hidden = true
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => openLightbox(idx))
  })

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox)
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderLightbox(currentGalleryIdx - 1))
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderLightbox(currentGalleryIdx + 1))
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox()
    })
  }
  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return
    if (e.key === 'Escape') closeLightbox()
    if (e.key === 'ArrowLeft') renderLightbox(currentGalleryIdx - 1)
    if (e.key === 'ArrowRight') renderLightbox(currentGalleryIdx + 1)
  })

  // ------------------------------------------------------------------------
  // 8. RSVP & WEDDING WISH (Dummy / localStorage — Siap Sambung Backend)
  // ------------------------------------------------------------------------
  const APPS_SCRIPT_URL =
    'https://script.google.com/macros/s/AKfycbxCCtgHiQy8vLEYDn5Z_t5CZECp1GxwJP1HOgyJDGT8mxw-9UAcXdyIPsblZi1DXWpmIA/exec'
  const PAGE_SIZE = 5

  async function loadWishes() {
    try {
      const res = await fetch(`${APPS_SCRIPT_URL}?action=rsvp`)
      const json = await res.json()
      if (json && json.ok && Array.isArray(json.data)) {
        return json.data
      }
    } catch {
      // Abaikan jika offline
    }
    return []
  }

  async function saveWish(wish) {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'rsvp',
        name: wish.name,
        status: wish.status,
        message: wish.message
      })
    })
    const json = await res.json()
    if (!json || !json.ok) {
      throw new Error((json && json.error) || 'Gagal menyimpan ucapan')
    }
    return json.item
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return '?'
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }

  const rsvpForm = document.getElementById('rsvp-form')
  const nameInput = document.getElementById('rsvp-name')
  const statusSelect = document.getElementById('rsvp-status')
  const msgInput = document.getElementById('rsvp-message')
  const nameCounter = document.getElementById('name-counter')
  const msgCounter = document.getElementById('msg-counter')
  const wishesListEl = document.getElementById('wishes-list')
  const loadMoreBtn = document.getElementById('load-more-btn')
  const submitBtn = rsvpForm ? rsvpForm.querySelector('.btn-submit-rsvp') : null

  let allWishes = []
  let visibleCount = PAGE_SIZE

  function renderWishes() {
    if (!wishesListEl) return
    wishesListEl.innerHTML = ''

    if (allWishes.length === 0) {
      wishesListEl.innerHTML =
        '<p class="wish-text" style="text-align:center;opacity:0.7;">Belum ada ucapan. Jadilah yang pertama mengirim doa &amp; ucapan!</p>'
      if (loadMoreBtn) loadMoreBtn.hidden = true
      return
    }

    const slice = allWishes.slice(0, visibleCount)
    slice.forEach((item) => {
      const card = document.createElement('article')
      card.className = 'wish-item'

      const badgeClass = item.status === 'Hadir' ? 'hadir' : 'tidak-hadir'

      card.innerHTML = `
        <div class="wish-avatar">${escapeHtml(getInitials(item.name))}</div>
        <div class="wish-body">
          <div class="wish-header">
            <span class="wish-name">${escapeHtml(item.name)}</span>
            <span class="wish-badge ${badgeClass}">${escapeHtml(item.status)}</span>
          </div>
          <p class="wish-text">${escapeHtml(item.message)}</p>
          <p class="wish-time">${escapeHtml(item.createdAt)}</p>
        </div>
      `
      wishesListEl.appendChild(card)
    })

    if (loadMoreBtn) {
      loadMoreBtn.hidden = visibleCount >= allWishes.length
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  if (nameInput && nameCounter) {
    nameInput.addEventListener('input', () => {
      nameCounter.textContent = `${nameInput.value.length}/100`
    })
  }

  if (msgInput && msgCounter) {
    msgInput.addEventListener('input', () => {
      msgCounter.textContent = `${msgInput.value.length}/500`
    })
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      visibleCount += PAGE_SIZE
      renderWishes()
    })
  }

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', async (e) => {
      e.preventDefault()
      const name = nameInput.value.trim()
      const status = statusSelect.value
      const message = msgInput.value.trim()

      if (!name || !status || !message) {
        showToast('Mohon lengkapi nama, kehadiran, dan ucapan.')
        return
      }

      if (submitBtn) {
        submitBtn.disabled = true
        submitBtn.textContent = 'Mengirim...'
      }

      try {
        const savedItem = await saveWish({ name, status, message })
        allWishes.unshift(savedItem)
        visibleCount = Math.max(visibleCount, PAGE_SIZE)
        renderWishes()

        rsvpForm.reset()
        nameCounter.textContent = '0/100'
        msgCounter.textContent = '0/500'
        showToast('Terima kasih! Ucapan Anda telah tersimpan.')
      } catch {
        showToast('Gagal mengirim ucapan. Coba lagi sebentar.')
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false
          submitBtn.textContent = 'Kirim Ucapan'
        }
      }
    })
  }

  loadWishes().then((data) => {
    allWishes = data
    renderWishes()
  })

  // ------------------------------------------------------------------------
  // 9. SMOOTH PARALLAX BACKGROUND & HERO PARALLAX (Tree Zoom+Blur, Flowers Scatter)
  // ------------------------------------------------------------------------
  const parallaxLayers = Array.from(document.querySelectorAll('.parallax-bg'))
  const heroSection = document.getElementById('top')
  const heroTree = document.querySelector('.hero-tree')
  const heroMount = document.querySelector('.hero-mount-range')
  const heroFlowers = Array.from(document.querySelectorAll('.hero-florals .hf'))
  const quoteSection = document.getElementById('quote')
  const quoteHandTop = document.querySelector('.quote-hand-top')
  const quoteHandBottom = document.querySelector('.quote-hand-bottom')
  const stdSection = document.getElementById('save-the-date')
  const stdChurch = document.querySelector('.std-church')
  const gallerySection = document.getElementById('gallery')
  const galleryViewport = document.querySelector('.gallery-viewport')
  const galleryTrack = document.getElementById('gallery-grid')
  const galleryProgressBar = document.getElementById('gallery-progress-bar')

  let galleryMaxScroll = 0

  function syncGalleryRunway() {
    if (!gallerySection || !galleryViewport || !galleryTrack) return
    galleryMaxScroll = Math.max(0, galleryTrack.scrollWidth - galleryViewport.clientWidth)
    const vh = window.innerHeight || 800
    gallerySection.style.height = `${Math.round(vh + galleryMaxScroll)}px`
  }
  const SIDE_FLOWERS = new Set(['hf-left-mid', 'hf-right-mid', 'hf-left-low', 'hf-right-low'])

  // Arah sebaran tiap bunga (dalam % lebar Hero & derajat rotasi)
  const FLOWER_SCATTER = {
    'hf-left-mid': { x: -30, y: -12, r: -16 },
    'hf-right-mid': { x: 30, y: -12, r: 16 },
    'hf-left-low': { x: -34, y: 10, r: -14 },
    'hf-right-low': { x: 34, y: 10, r: 14 },
    'hf-bottom-left': { x: -26, y: 22, r: -12 },
    'hf-bottom-right': { x: 26, y: 22, r: 12 },
    'hf-bottom-mid-l': { x: -16, y: 28, r: -10 },
    'hf-bottom-mid-r': { x: 16, y: 28, r: 10 },
    'hf-bottom-center': { x: 0, y: 34, r: 0 },
    'hf-bottom-front-l': { x: -12, y: 26, r: -14 },
    'hf-bottom-front-r': { x: 12, y: 26, r: 14 }
  }

  let ticking = false
  let scrollEndTimer = null

  function updateParallax() {
    const vh = window.innerHeight || 1
    const scrollY = window.scrollY || window.pageYOffset || 0

    // Parallax background layers
    parallaxLayers.forEach((layer) => {
      const parent = layer.parentElement
      if (!parent) return
      const rect = parent.getBoundingClientRect()
      if (rect.bottom < -120 || rect.top > vh + 120) return

      const speed = parseFloat(layer.dataset.speed || '0.25')
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh
      const offsetY = Math.max(-70, Math.min(70, progress * 140 * speed))
      layer.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`
    })

    // Hero Tree (Zoom In + Blur) & Florals (Keurai keluar) memakai nilai scroll yang sama
    if (heroSection) {
      const heroH = heroSection.offsetHeight || vh
      const heroW = heroSection.offsetWidth || 480
      const progress = Math.max(0, Math.min(1, scrollY / (heroH * 0.8)))

      if (heroTree) {
        const treeScale = 1 + progress * 0.38 // Zoom In: 1.00 -> 1.38
        const treeBlur = progress * 8 // Blur: 0px -> 8px
        const treeY = progress * -20
        heroTree.style.setProperty('--tree-scale', treeScale.toFixed(3))
        heroTree.style.setProperty('--tree-blur', `${treeBlur.toFixed(2)}px`)
        heroTree.style.setProperty('--tree-y', `${treeY.toFixed(1)}px`)
      }

      if (heroMount) {
        const mountScale = 1 + progress * 0.28 // Membesar: 1.00 -> 1.28
        const mountY = progress * 72 // Ikut turun lebih dalam ke bawah
        const mountBlur = progress * 5 // Blur: 0px -> 5px
        heroMount.style.transform = `translateX(-50%) translateY(${mountY.toFixed(1)}px) scale(${mountScale.toFixed(3)})`
        heroMount.style.filter = `blur(${mountBlur.toFixed(2)}px)`
      }

      heroFlowers.forEach((el) => {
        const key = Object.keys(FLOWER_SCATTER).find((cls) => el.classList.contains(cls))
        if (!key) return
        const cfg = FLOWER_SCATTER[key]
        const dx = (cfg.x / 100) * heroW * progress
        const dy = (cfg.y / 100) * heroW * progress
        const dr = cfg.r * progress
        el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`
        el.style.rotate = `${dr.toFixed(1)}deg`
        el.style.opacity = String(Math.max(0.25, 1 - progress * 0.55))
        if (SIDE_FLOWERS.has(key)) {
          el.style.filter = `blur(${(progress * 3).toFixed(2)}px)`
        }
      })
    }

    // Quote Hands (Pemberian Cincin): muncul perlahan dari sisi atas & bawah sambil zoom in halus
    if (quoteSection && (quoteHandTop || quoteHandBottom)) {
      const qRect = quoteSection.getBoundingClientRect()
      // 0 saat section baru masuk dari bawah layar -> 1 saat section berada di tengah layar
      const qProgress = Math.max(0, Math.min(1, (vh - qRect.top) / (vh * 0.95)))
      const qW = quoteSection.offsetWidth || 480
      const scale = 0.96 + qProgress * 0.14 // 0.96 -> 1.10 (hampir bersentuhan di akhir, tidak tabrakan)
      const opacity = 0.08 + qProgress * 0.42 // 0.08 -> 0.50
      const remain = 1 - qProgress

      if (quoteHandTop) {
        const tx = remain * qW * 0.18
        const ty = remain * -qW * 0.22
        quoteHandTop.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
        quoteHandTop.style.opacity = opacity.toFixed(3)
      }

      if (quoteHandBottom) {
        const tx = remain * -qW * 0.18
        const ty = remain * qW * 0.22
        quoteHandBottom.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
        quoteHandBottom.style.opacity = opacity.toFixed(3)
      }
    }

    // Save the Date Church Parallax (naik perlahan + zoom in halus)
    if (stdSection && stdChurch) {
      const sRect = stdSection.getBoundingClientRect()
      const sProgress = Math.max(0, Math.min(1, (vh - sRect.top) / (vh + sRect.height * 0.4)))
      const churchY = (1 - sProgress) * 44 - 12 // +32px -> -12px
      const churchScale = 0.96 + sProgress * 0.14 // 0.96 -> 1.10
      stdChurch.style.transform = `translateX(-50%) translateY(${churchY.toFixed(1)}px) scale(${churchScale.toFixed(3)})`
    }

    // Wedding Gallery: Scroll Down -> Slide Horizontal sampai foto terakhir
    if (gallerySection && galleryTrack && galleryMaxScroll > 0) {
      const gRect = gallerySection.getBoundingClientRect()
      const totalScrollable = gallerySection.offsetHeight - vh
      if (totalScrollable > 0) {
        const gProgress = Math.max(0, Math.min(1, -gRect.top / totalScrollable))
        const offsetX = gProgress * galleryMaxScroll
        galleryTrack.style.transform = `translate3d(${-offsetX.toFixed(1)}px, 0, 0)`
        if (galleryProgressBar) {
          galleryProgressBar.style.width = `${(gProgress * 100).toFixed(1)}%`
        }
      }
    }

    ticking = false
  }

  window.addEventListener(
    'scroll',
    () => {
      if (document.body.classList.contains('is-opened')) {
        document.body.classList.add('is-scrolling')
        clearTimeout(scrollEndTimer)
        scrollEndTimer = setTimeout(() => {
          document.body.classList.remove('is-scrolling')
        }, 150)
      }
      if (!ticking) {
        window.requestAnimationFrame(updateParallax)
        ticking = true
      }
    },
    { passive: true }
  )
  window.addEventListener(
    'resize',
    () => {
      syncGalleryRunway()
      updateParallax()
    },
    { passive: true }
  )
  syncGalleryRunway()
  updateParallax()

  // ------------------------------------------------------------------------
  // 10. FALLING LEAVES ACCENT (3 Depth Layers + Variasi Warna)
  // ------------------------------------------------------------------------
  const LEAF_COLORS = ['leaf-sage', 'leaf-gold', 'leaf-cream', 'leaf-blush']
  const LEAF_DEPTHS = [
    { cls: 'leaf-back', baseDur: 13 },
    { cls: 'leaf-mid', baseDur: 9.5 },
    { cls: 'leaf-front', baseDur: 7.2 }
  ]

  document.querySelectorAll('.petals-layer').forEach((layer) => {
    const count = 14
    for (let i = 0; i < count; i++) {
      const leaf = document.createElement('span')
      const depth = LEAF_DEPTHS[i % LEAF_DEPTHS.length]
      const color = LEAF_COLORS[i % LEAF_COLORS.length]
      leaf.className = `petal ${depth.cls} ${color}`

      const left = (i * 7.5 + (i % 3) * 4) % 94
      const duration = depth.baseDur + (i % 4) * 1.4
      const delay = -(i * 1.15)
      const drift = (i % 2 === 0 ? 1 : -1) * (22 + (i % 4) * 12)

      leaf.style.left = `${left}%`
      leaf.style.animationDuration = `${duration.toFixed(1)}s`
      leaf.style.animationDelay = `${delay.toFixed(1)}s`
      leaf.style.setProperty('--drift', `${drift}px`)
      layer.appendChild(leaf)
    }
  })
})()
