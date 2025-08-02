// Global variables
let currentPage = "home"
let userPoints = 1420
let scannerStep = 1

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
  initializeApp()
  setupEventListeners()
  animateCharts()
})

function initializeApp() {
  // Set initial page
  showPage("home")

  // Initialize filter functionality
  setupFilters()

  // Initialize tabs
  setupTabs()

  // Initialize category filters
  setupCategoryFilters()
}

function setupEventListeners() {
  // Bottom navigation
  const navButtons = document.querySelectorAll(".nav-btn")
  navButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const page = this.dataset.page
      showPage(page)
      setActiveNavButton(this)
    })
  })

  // Modal close buttons
  const closeButtons = document.querySelectorAll(".close-btn")
  closeButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const modal = this.closest(".modal")
      closeModal(modal.id.replace("-modal", ""))
    })
  })

  // Click outside modal to close
  const modals = document.querySelectorAll(".modal")
  modals.forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModal(modal.id.replace("-modal", ""))
      }
    })
  })

  // Toggle switches
  const toggles = document.querySelectorAll(".toggle input")
  toggles.forEach((toggle) => {
    toggle.addEventListener("change", function () {
      console.log("Toggle changed:", this.checked)
    })
  })
}

function showPage(pageId) {
  // Hide all pages
  const pages = document.querySelectorAll(".page")
  pages.forEach((page) => {
    page.classList.remove("active")
  })

  // Show selected page
  const targetPage = document.getElementById(pageId + "-page")
  if (targetPage) {
    targetPage.classList.add("active")
    currentPage = pageId
  }

  // Update header for different pages
  updateHeader(pageId)
}

function updateHeader(pageId) {
  const header = document.querySelector(".header")
  const pageHeaders = document.querySelectorAll(".page-header")

  if (pageId === "home") {
    header.style.display = "block"
    pageHeaders.forEach((h) => (h.style.display = "none"))
  } else {
    header.style.display = "none"
    pageHeaders.forEach((h) => (h.style.display = "flex"))
  }
}

function setActiveNavButton(activeBtn) {
  const navButtons = document.querySelectorAll(".nav-btn")
  navButtons.forEach((btn) => {
    btn.classList.remove("active")
  })
  activeBtn.classList.add("active")
}

function openModal(modalId) {
  const modal = document.getElementById(modalId + "-modal")
  if (modal) {
    modal.classList.add("active")
    document.body.style.overflow = "hidden"

    // Special handling for scanner modal
    if (modalId === "scanner") {
      startScannerSequence()
    }
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId + "-modal")
  if (modal) {
    modal.classList.remove("active")
    document.body.style.overflow = "auto"

    // Reset scanner modal
    if (modalId === "scanner") {
      resetScannerModal()
    }
  }
}

function startScannerSequence() {
  scannerStep = 1
  showScannerStep(1)

  // Step 1: Scanning (3 seconds)
  setTimeout(() => {
    showScannerStep(2)

    // Step 2: Processing (2 seconds)
    setTimeout(() => {
      showScannerStep(3)
    }, 2000)
  }, 3000)
}

function showScannerStep(step) {
  const steps = document.querySelectorAll(".scanner-step")
  steps.forEach((s) => s.classList.remove("active"))

  const targetStep = document.getElementById(`scanner-step-${step}`)
  if (targetStep) {
    targetStep.classList.add("active")
  }

  scannerStep = step
}

function resetScannerModal() {
  scannerStep = 1
  showScannerStep(1)
}

function setupFilters() {
  const filterButtons = document.querySelectorAll(".filter-btn")
  const locationItems = document.querySelectorAll(".location-item")

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const filter = this.dataset.filter

      // Update active button
      filterButtons.forEach((b) => b.classList.remove("active"))
      this.classList.add("active")

      // Filter locations
      locationItems.forEach((item) => {
        const category = item.dataset.category
        if (filter === "all" || category === filter) {
          item.style.display = "flex"
        } else {
          item.style.display = "none"
        }
      })
    })
  })
}

function setupTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn")
  const tabContents = document.querySelectorAll(".tab-content")

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const tabId = this.dataset.tab

      // Update active button
      tabButtons.forEach((b) => b.classList.remove("active"))
      this.classList.add("active")

      // Show corresponding content
      tabContents.forEach((content) => {
        content.classList.remove("active")
      })

      const targetContent = document.getElementById(tabId + "-tab")
      if (targetContent) {
        targetContent.classList.add("active")
      }
    })
  })
}

function setupCategoryFilters() {
  const categoryButtons = document.querySelectorAll(".category-btn")

  categoryButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      const category = this.dataset.category
      const container = this.closest(".modal-body")

      // Update active button
      const siblingButtons = container.querySelectorAll(".category-btn")
      siblingButtons.forEach((b) => b.classList.remove("active"))
      this.classList.add("active")

      // Filter items
      const items = container.querySelectorAll("[data-category]")
      items.forEach((item) => {
        const itemCategory = item.dataset.category
        if (category === "all" || itemCategory === category) {
          item.style.display = "block"
        } else {
          item.style.display = "none"
        }
      })
    })
  })
}

function redeemReward(rewardName, cost) {
  if (userPoints >= cost) {
    userPoints -= cost
    updateUserPoints()
    showNotification(`Parabéns! Você resgatou: ${rewardName}`, "success")
    closeModal("marketplace")
  } else {
    const needed = cost - userPoints
    showNotification(`Você precisa de ${needed} pontos a mais para resgatar este item.`, "warning")
  }
}

function updateUserPoints() {
  const pointsElements = document.querySelectorAll(".credits-badge")
  pointsElements.forEach((el) => {
    el.textContent = `${userPoints} pontos`
  })

  // Update impact cards
  const pointsCard = document.querySelector(".impact-card.purple .card-value")
  if (pointsCard) {
    pointsCard.textContent = `${userPoints} pontos`
  }
}

function showNotification(message, type = "info") {
  // Create notification element
  const notification = document.createElement("div")
  notification.className = `notification-toast ${type}`
  notification.innerHTML = `
        <div class="toast-content">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
            <span>${message}</span>
        </div>
    `

  // Add styles
  notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 12px 16px;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        max-width: 300px;
    `

  const toastContent = notification.querySelector(".toast-content")
  toastContent.style.cssText = `
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 14px;
        font-weight: 500;
    `

  document.body.appendChild(notification)

  // Animate in
  setTimeout(() => {
    notification.style.transform = "translateX(0)"
  }, 100)

  // Remove after 3 seconds
  setTimeout(() => {
    notification.style.transform = "translateX(100%)"
    setTimeout(() => {
      document.body.removeChild(notification)
    }, 300)
  }, 3000)
}

function getNotificationIcon(type) {
  switch (type) {
    case "success":
      return "check-circle"
    case "warning":
      return "exclamation-triangle"
    case "error":
      return "times-circle"
    default:
      return "info-circle"
  }
}

function getNotificationColor(type) {
  switch (type) {
    case "success":
      return "#4CAF50"
    case "warning":
      return "#FFC107"
    case "error":
      return "#f44336"
    default:
      return "#03A9F4"
  }
}

function animateCharts() {
  // Animate activity chart bars
  const chartBars = document.querySelectorAll(".chart-bar")
  chartBars.forEach((bar, index) => {
    setTimeout(() => {
      bar.style.opacity = "1"
      bar.style.transform = "translateY(0)"
    }, index * 100)
  })

  // Animate progress bars
  const progressBars = document.querySelectorAll(".progress-fill, .goal-fill, .participation-fill")
  progressBars.forEach((bar, index) => {
    setTimeout(() => {
      const width = bar.style.width
      bar.style.width = "0%"
      setTimeout(() => {
        bar.style.width = width
      }, 100)
    }, index * 200)
  })
}

// Simulate real-time updates
function simulateRealTimeUpdates() {
  setInterval(() => {
    // Update random impact values
    const impactCards = document.querySelectorAll(".card-value")
    impactCards.forEach((card) => {
      if (Math.random() > 0.95) {
        // 5% chance to update
        const currentValue = Number.parseFloat(card.textContent.replace(/[^\d.]/g, ""))
        const newValue = currentValue + Math.random() * 10
        const unit = card.textContent.replace(/[\d.,\s]/g, "")
        card.textContent = `${newValue.toFixed(0)} ${unit}`

        // Add pulse animation
        card.parentElement.parentElement.style.animation = "pulse 0.5s ease"
        setTimeout(() => {
          card.parentElement.parentElement.style.animation = ""
        }, 500)
      }
    })
  }, 5000)
}

// Add pulse animation CSS
const style = document.createElement("style")
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
`
document.head.appendChild(style)

// Start real-time updates
setTimeout(simulateRealTimeUpdates, 2000)

// Add touch support for mobile
function addTouchSupport() {
  const buttons = document.querySelectorAll("button, .card, .location-item, .leader-item")

  buttons.forEach((btn) => {
    btn.addEventListener("touchstart", function () {
      this.style.transform = "scale(0.98)"
    })

    btn.addEventListener("touchend", function () {
      this.style.transform = ""
    })
  })
}

// Initialize touch support
addTouchSupport()

// Handle orientation changes
window.addEventListener("orientationchange", () => {
  setTimeout(() => {
    animateCharts()
  }, 500)
})

// Add keyboard navigation
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const activeModal = document.querySelector(".modal.active")
    if (activeModal) {
      const modalId = activeModal.id.replace("-modal", "")
      closeModal(modalId)
    }
  }
})

// Service Worker registration (for PWA functionality)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("ServiceWorker registration successful")
      })
      .catch((err) => {
        console.log("ServiceWorker registration failed")
      })
  })
}

// Add to home screen prompt
let deferredPrompt
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault()
  deferredPrompt = e

  // Show install button or banner
  showInstallPrompt()
})

function showInstallPrompt() {
  const installBanner = document.createElement("div")
  installBanner.innerHTML = `
        <div style="
            position: fixed;
            bottom: 100px;
            left: 20px;
            right: 20px;
            background: #4CAF50;
            color: white;
            padding: 16px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            z-index: 1000;
        ">
            <div>
                <strong>Instalar VERDECIDADE</strong>
                <p style="margin: 4px 0 0; font-size: 14px; opacity: 0.9;">
                    Adicione à tela inicial para acesso rápido
                </p>
            </div>
            <button onclick="installApp()" style="
                background: white;
                color: #4CAF50;
                border: none;
                padding: 8px 16px;
                border-radius: 8px;
                font-weight: 600;
                cursor: pointer;
            ">
                Instalar
            </button>
            <button onclick="dismissInstall()" style="
                background: transparent;
                color: white;
                border: none;
                padding: 8px;
                margin-left: 8px;
                cursor: pointer;
            ">
                ✕
            </button>
        </div>
    `

  document.body.appendChild(installBanner)
  window.installBanner = installBanner
}

function installApp() {
  if (deferredPrompt) {
    deferredPrompt.prompt()
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === "accepted") {
        console.log("User accepted the install prompt")
      }
      deferredPrompt = null
      dismissInstall()
    })
  }
}

function dismissInstall() {
  if (window.installBanner) {
    document.body.removeChild(window.installBanner)
    window.installBanner = null
  }
}

// Initialize app features
console.log("VERDECIDADE App initialized successfully! 🌱")
