"use client"

import { useEffect, useRef } from "react"
import "../styles/homepage.css"

const LandingPage = () => {
  const heroImageRef = useRef(null)

  // Effect for the floating animation of the hero image
  useEffect(() => {
    const heroImage = heroImageRef.current
    if (!heroImage) return

    let animationFrameId
    const startTime = Date.now()

    const animateImage = () => {
      const currentTime = Date.now()
      const elapsed = (currentTime - startTime) / 1000 // Convert to seconds

      // Create a floating effect using sine waves
      const translateY = Math.sin(elapsed) * 15 // Vertical movement
      const translateX = Math.sin(elapsed / 2) * 5 // Slight horizontal movement
      const rotate = Math.sin(elapsed / 3) * 3 // Slight rotation

      // Apply the transforms
      heroImage.style.transform = `
        translate3d(${translateX}px, ${translateY}px, 0)
        rotate(${rotate}deg)
        perspective(1000px) rotateY(-10deg)
      `

      animationFrameId = requestAnimationFrame(animateImage)
    }

    animateImage()

    // Cleanup animation on unmount
    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div className="landing-page">
      <header className="header">
        <div className="logo">CRYSTALCORE</div>
        <nav>
          <a href="#">Home</a>
          <a href="#">Mining Project</a>
          <a href="#">Marketplace</a>
          <a href="#">Contact Us</a>
          <a href="#">About Us</a>
        </nav>
        <button className="register-btn">Register Now</button>
      </header>

      <section className="hero">
        <div className="hero-content">
          <h1>
            Discover Precious <span>Gem Resources</span>
          </h1>
          <p>Innovative mining solutions for sustainable resource management</p>
          <button className="cta-btn">Explore Projects</button>
        </div>
        <div className="hero-image-container">
          <img ref={heroImageRef} src="" alt="Mining Gems" className="hero-image" />
        </div>
      </section>

      <section className="clients">
        <h2>Our Clients</h2>
        <p>We have been working with some Fortune 500+ clients</p>
        <div className="logos">
          <img src="/strong-foundation-mining.png" alt="Client 1" />
          <img src="/abstract-gem-logo.png" alt="Client 2" />
          <img src="/elegant-gem-logo.png" alt="Client 3" />
        </div>
      </section>

      <section className="features">
        <h2>Comprehensive Mining & Resource Management</h2>
        <div className="feature-grid">
          <div className="feature-box">
            <h3>Land Management</h3>
            <p>Efficient tracking and management of mining properties and resources.</p>
          </div>
          <div className="feature-box">
            <h3>Mining Projects</h3>
            <p>End-to-end project management for mining operations of all sizes.</p>
          </div>
          <div className="feature-box">
            <h3>Gem Classification</h3>
            <p>Advanced systems for identifying and classifying precious gemstones.</p>
          </div>
        </div>
      </section>

      <section className="testimonial">
        <img src="/bustling-mine-operation.png" alt="Mining Operations" />
        <div>
          <h2>Transforming the mining industry through technology</h2>
          <p>
            Our innovative solutions have helped companies increase efficiency by up to 35% while maintaining
            sustainable practices.
          </p>
          <button className="cta-btn">Learn More</button>
        </div>
      </section>

      <section className="stats">
        <div>
          <h3>250+</h3>
          <p>Mining Projects</p>
        </div>
        <div>
          <h3>12,500</h3>
          <p>Acres Managed</p>
        </div>
        <div>
          <h3>35+</h3>
          <p>Countries</p>
        </div>
        <div>
          <h3>98%</h3>
          <p>Client Satisfaction</p>
        </div>
      </section>

      <section className="blog">
        <h2>Latest Insights from CrystalCore</h2>
        <div className="blog-posts">
          <div className="post">
            <img src="/eco-mine-future.png" alt="Sustainable Mining" />
            <p>Sustainable Mining Practices: The Future of Resource Extraction</p>
          </div>
          <div className="post">
            <img src="/gemstone-market-analysis.png" alt="Gemstone Market" />
            <p>Global Gemstone Market Trends for 2025</p>
          </div>
          <div className="post">
            <img
              src="/placeholder.svg?height=200&width=300&query=mining technology innovation"
              alt="Mining Technology"
            />
            <p>Technological Innovations Reshaping the Mining Industry</p>
          </div>
        </div>
      </section>

      <section className="final-cta">
        <h2>Ready to transform your mining operations?</h2>
        <button className="cta-btn">Request a Demo</button>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <div>
            <div className="logo">CRYSTALCORE</div>
            <p>Innovative solutions for the mining industry</p>
          </div>
          <div className="footer-links">
            <div>
              <h4>Company</h4>
              <a href="#">About us</a>
              <a href="#">Our Services</a>
              <a href="#">Projects</a>
              <a href="#">Testimonials</a>
            </div>
            <div>
              <h4>Support</h4>
              <a href="#">Help center</a>
              <a href="#">Terms of service</a>
              <a href="#">Privacy policy</a>
              <a href="#">Contact us</a>
            </div>
            <div>
              <h4>Stay up to date</h4>
              <p>Subscribe to our newsletter</p>
              <input type="email" placeholder="Your email address" />
            </div>
          </div>
        </div>
        <p className="copyright">© 2025 CrystalCore. All rights reserved.</p>
      </footer>
    </div>
  )
}

export default LandingPage
