document.addEventListener('DOMContentLoaded', () => {
  // Check if touch device
  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches;

  // ==========================================================================
  // Custom Cursor with Easing & Throttled Trail (Desktop Only)
  // ==========================================================================
  const cursorDot = document.getElementById('ui-cursor-dot');
  const cursorRing = document.getElementById('ui-cursor-ring');
  const cursorContainer = document.getElementById('ui-custom-cursor');

  if (isTouchDevice) {
    if (cursorContainer) cursorContainer.style.display = 'none';
  } else {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    let lastTrailX = 0, lastTrailY = 0;

    // Track mouse position
    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Position the absolute dot immediately
      if (cursorDot) {
        cursorDot.style.left = `${mouseX}px`;
        cursorDot.style.top = `${mouseY}px`;
      }

      // Spawn trail dots with distance throttling (min 15px travel)
      const dist = Math.hypot(mouseX - lastTrailX, mouseY - lastTrailY);
      if (dist > 15) {
        createTrailDot(mouseX, mouseY);
        lastTrailX = mouseX;
        lastTrailY = mouseY;
      }
    });

    // Lerp (easing) for the follower ring
    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;

      if (cursorRing) {
        cursorRing.style.left = `${ringX}px`;
        cursorRing.style.top = `${ringY}px`;
      }

      requestAnimationFrame(renderCursor);
    };
    requestAnimationFrame(renderCursor);

    // Create fading trail dots (scatter plot theme)
    const createTrailDot = (x, y) => {
      const trail = document.createElement('div');
      trail.className = 'cursor-trail-dot';
      trail.style.left = `${x}px`;
      trail.style.top = `${y}px`;
      
      // Randomize small size offset
      const scale = 0.5 + Math.random() * 0.8;
      trail.style.transform = `translate(-50%, -50%) scale(${scale})`;
      
      document.body.appendChild(trail);

      // Clean up DOM nodes after animation
      setTimeout(() => {
        trail.remove();
      }, 800);
    };

    // Expand cursor ring on interactive hovers
    const interactiveElements = document.querySelectorAll('a, button, .project-card, .featured-card, .skills-category, .pub-item, .cert-card');
    interactiveElements.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        if (cursorContainer) cursorContainer.classList.add('cursor-hover');
      });
      el.addEventListener('mouseleave', () => {
        if (cursorContainer) cursorContainer.classList.remove('cursor-hover');
      });
    });
  }

  // ==========================================================================
  // Terminal Boot Intro Sequence (Null-Safe & Storage Protected)
  // ==========================================================================
  const introOverlay = document.getElementById('intro-overlay');
  const skipBtn = document.getElementById('btn-skip-intro');

  const lines = [
    { id: 'term-line-1', text: 'Initializing analyst.exe...', speed: 30 },
    { id: 'term-line-2', text: 'Loading historical dataset records... [770,000 records loaded]', speed: 20 },
    { id: 'term-line-3', text: 'Compiling neural network layers & regression pipelines...', speed: 25 },
    { id: 'term-line-4', text: 'Establishing secure communication connection...', speed: 30 },
    { id: 'term-line-5', text: 'Welcome. Connection established for: M. Shahzar Nasir', speed: 40 }
  ];

  let currentLineIndex = 0;

  const typeWriter = (lineObj, callback) => {
    const el = document.getElementById(lineObj.id);
    if (!el) {
      if (callback) callback();
      return;
    }
    el.classList.add('active', 'current');
    
    let charIndex = 0;
    const text = lineObj.text;

    const type = () => {
      if (charIndex < text.length) {
        el.textContent += text.charAt(charIndex);
        charIndex++;
        setTimeout(type, lineObj.speed);
      } else {
        el.classList.remove('current');
        if (callback) callback();
      }
    };
    type();
  };

  const runTerminalSequence = () => {
    if (currentLineIndex < lines.length) {
      typeWriter(lines[currentLineIndex], () => {
        currentLineIndex++;
        setTimeout(runTerminalSequence, 400); // Small pause between lines
      });
    } else {
      // Sequence completed, slide out after small buffer
      setTimeout(dismissIntro, 800);
    }
  };

  const dismissIntro = () => {
    if (introOverlay) {
      introOverlay.classList.add('dismissed');
      
      // Wrap sessionStorage to prevent browser local SecurityErrors
      try {
        sessionStorage.setItem('portfolio-intro-played', 'true');
      } catch (e) {
        console.warn('sessionStorage not accessible:', e);
      }
      
      // Fully clear from display tree after transitions complete (800ms)
      setTimeout(() => {
        introOverlay.style.display = 'none';
      }, 800);
    }
  };

  // Check storage with try-catch fallback
  let introPlayed = 'false';
  try {
    introPlayed = sessionStorage.getItem('portfolio-intro-played');
  } catch (e) {
    console.warn('sessionStorage not accessible:', e);
  }

  if (introPlayed === 'true' && introOverlay) {
    introOverlay.style.display = 'none';
  } else {
    runTerminalSequence();
  }

  // Bind skip control
  if (skipBtn) {
    skipBtn.addEventListener('click', dismissIntro);
  }

  // ==========================================================================
  // Scroll Reveal System using IntersectionObserver
  // ==========================================================================
  const revealElements = document.querySelectorAll('.reveal');
  
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target); // Trigger once
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback if IntersectionObserver is not supported
    revealElements.forEach((el) => el.classList.add('revealed'));
  }

  // ==========================================================================
  // Stats Counting Animation
  // ==========================================================================
  const statsContainer = document.getElementById('about-stats-container');
  const statNumbers = document.querySelectorAll('.stat-num');

  const animateStats = () => {
    statNumbers.forEach((stat) => {
      if (!stat) return;
      const target = parseFloat(stat.getAttribute('data-target'));
      const prefix = stat.getAttribute('data-prefix') || '';
      const suffix = stat.getAttribute('data-suffix') || '';
      const decimals = target % 1 !== 0;

      let startValue = 0;
      const duration = 2000; // 2 seconds
      let startTime = null;

      const step = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        
        let currentValue = progress * target;
        
        if (decimals) {
          stat.textContent = `${prefix}${currentValue.toFixed(1)}${suffix}`;
        } else {
          // Format with thousands separator if high number
          const roundedVal = Math.floor(currentValue);
          const formattedVal = roundedVal >= 1000 ? roundedVal.toLocaleString() : roundedVal;
          stat.textContent = `${prefix}${formattedVal}${suffix}`;
        }

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          // Snap directly to target at completion to avoid float issues
          const formattedFinal = target >= 1000 ? target.toLocaleString() : target;
          stat.textContent = `${prefix}${formattedFinal}${suffix}`;
        }
      };

      requestAnimationFrame(step);
    });
  };

  if ('IntersectionObserver' in window && statsContainer) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateStats();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statsObserver.observe(statsContainer);
  } else {
    animateStats();
  }

  // ==========================================================================
  // Interactive SVG Avatar Mouse Halo Shift (Monochrome Gravity Effect)
  // ==========================================================================
  const avatarWrapper = document.getElementById('visual-avatar-wrapper');
  const haloDots = document.querySelectorAll('.avatar-halo-dot');

  if (avatarWrapper && !isTouchDevice) {
    avatarWrapper.addEventListener('mousemove', (e) => {
      const rect = avatarWrapper.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2; // Offset from center
      const y = e.clientY - rect.top - rect.height / 2;

      // Apply subtle dynamic attraction translation to each dot based on custom style props
      haloDots.forEach((dot) => {
        const factor = parseFloat(dot.getAttribute('opacity')) || 0.5;
        const dx = (x / rect.width) * 20 * factor;
        const dy = (y / rect.height) * 20 * factor;
        dot.style.transform = `translate(${dx}px, ${dy}px)`;
      });
    });

    avatarWrapper.addEventListener('mouseleave', () => {
      // Return dots to absolute rest points
      haloDots.forEach((dot) => {
        dot.style.transform = 'translate(0px, 0px)';
      });
    });
  }

  // ==========================================================================
  // Interactive 3D Card Tilt Engine (Desktop Only)
  // ==========================================================================
  if (!isTouchDevice) {
    const cards = document.querySelectorAll('.project-card, .featured-card, .skills-category, .pub-item, .cert-card');
    
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // cursor coordinate relative to bounding width
        const y = e.clientY - rect.top;  // cursor coordinate relative to bounding height

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        // Calculate rotation intensity based on cursor proximity to borders (max 10deg)
        const rotateX = ((centerY - y) / centerY) * 10;
        const rotateY = ((x - centerX) / centerX) * 10;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
      });

      card.addEventListener('mouseleave', () => {
        // Reset card geometry smoothly
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
      });
    });
  }

  // ==========================================================================
  // Project Visualizer Animations
  // ==========================================================================

  // 1. Sapphire Size Predictor (S/M/L scanner animation loop)
  const sizeBtns = {
    s: document.getElementById('size-s'),
    m: document.getElementById('size-m'),
    l: document.getElementById('size-l'),
    xl: document.getElementById('size-xl')
  };
  const confidenceBar = document.getElementById('confidence-bar');
  const confidencePct = document.getElementById('confidence-pct');

  const runSapphireVisualizer = () => {
    // Check if buttons are loaded to prevent null pointer exceptions
    if (!sizeBtns.s || !sizeBtns.m || !sizeBtns.l || !sizeBtns.xl) return;

    // Phase 1: Scanning effect
    let scanCount = 0;
    const sizes = ['s', 'm', 'l', 'xl'];
    
    // Clear selections
    sizes.forEach(sz => {
      if (sizeBtns[sz]) sizeBtns[sz].classList.remove('selected', 'scanning');
    });
    if (confidenceBar) confidenceBar.style.width = '0%';
    if (confidencePct) confidencePct.textContent = '0%';

    const scanInterval = setInterval(() => {
      // Flicker active scanner indicator
      const activeSize = sizes[scanCount % sizes.length];
      sizes.forEach(sz => {
        if (sizeBtns[sz]) sizeBtns[sz].classList.remove('scanning');
      });
      if (sizeBtns[activeSize]) sizeBtns[activeSize].classList.add('scanning');
      scanCount++;

      if (scanCount > 8) {
        clearInterval(scanInterval);
        
        // Phase 2: Land on M (The Predicted Size)
        sizes.forEach(sz => {
          if (sizeBtns[sz]) sizeBtns[sz].classList.remove('scanning');
        });
        if (sizeBtns['m']) sizeBtns['m'].classList.add('selected');

        // Phase 3: Grow Confidence Metric
        setTimeout(() => {
          if (confidenceBar) confidenceBar.style.width = '94%';
          
          // Animate text percent numbers up to 94%
          let currentPct = 0;
          const pctInterval = setInterval(() => {
            currentPct += 2;
            if (currentPct <= 94) {
              if (confidencePct) confidencePct.textContent = `${currentPct}%`;
            } else {
              clearInterval(pctInterval);
            }
          }, 20);
        }, 300);

        // Restart loop after 6.5 seconds
        setTimeout(runSapphireVisualizer, 6500);
      }
    }, 250);
  };

  // Run Sapphire Visualizer once container enters screen
  const sapphireContainer = document.getElementById('vis-sapphire');
  if ('IntersectionObserver' in window && sapphireContainer) {
    const sapphireObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runSapphireVisualizer();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    sapphireObserver.observe(sapphireContainer);
  } else {
    runSapphireVisualizer();
  }


  // 2. Supply Chain Risk Model (Sweeping Dial Gauge)
  const supplyDial = document.getElementById('supply-dial');
  const supplyDialVal = document.getElementById('supply-dial-val');
  const indWeather = document.getElementById('ind-weather');
  const indPort = document.getElementById('ind-port');

  const runSupplyVisualizer = () => {
    if (!supplyDial || !supplyDialVal) return;

    // 73.8% target accuracy -> offset = stroke-dasharray (377) * (1 - 0.738) = 98.77
    const dashArray = 377;
    const accuracy = 0.738;
    const offsetTarget = dashArray * (1 - accuracy);

    // Initial resets
    supplyDial.style.strokeDashoffset = dashArray;
    supplyDialVal.textContent = '0%';
    if (indWeather) indWeather.classList.remove('active');
    if (indPort) indPort.classList.remove('active');

    setTimeout(() => {
      // Transition radial fill SVG path
      supplyDial.style.strokeDashoffset = offsetTarget;

      // Animate percentage numbers
      let currentVal = 0;
      const valInterval = setInterval(() => {
        currentVal += 0.9;
        if (currentVal <= 73.8) {
          supplyDialVal.textContent = `${currentVal.toFixed(1)}%`;
        } else {
          supplyDialVal.textContent = '73.8%';
          clearInterval(valInterval);

          // Activate driver nodes at completion of accuracy sweep
          setTimeout(() => {
            if (indWeather) indWeather.classList.add('active');
          }, 200);
          setTimeout(() => {
            if (indPort) indPort.classList.add('active');
          }, 500);
        }
      }, 20);
    }, 400);

    // Breathe / Reset loop every 9 seconds
    setTimeout(runSupplyVisualizer, 9000);
  };

  const supplyContainer = document.getElementById('vis-supply');
  if ('IntersectionObserver' in window && supplyContainer) {
    const supplyObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runSupplyVisualizer();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    supplyObserver.observe(supplyContainer);
  } else {
    runSupplyVisualizer();
  }


  // 3. Online Retail Analytics (Mini bar charts)
  const retailBars = [
    document.getElementById('retail-bar-1'),
    document.getElementById('retail-bar-2'),
    document.getElementById('retail-bar-3')
  ];
  const retailVals = [
    document.getElementById('retail-val-1'),
    document.getElementById('retail-val-2'),
    document.getElementById('retail-val-3')
  ];

  const runRetailVisualizer = () => {
    // Reset columns and labels
    retailBars.forEach(bar => {
      if (bar) bar.style.height = '0%';
    });
    retailVals.forEach(val => {
      if (val) val.classList.remove('visible');
    });

    setTimeout(() => {
      // Sequentially grow columns and reveal label overlays
      retailBars.forEach((bar, index) => {
        if (!bar) return;
        const targetHeight = bar.getAttribute('data-height-target') || '50%';
        setTimeout(() => {
          bar.style.height = targetHeight;
          setTimeout(() => {
            if (retailVals[index]) retailVals[index].classList.add('visible');
          }, 350);
        }, index * 300);
      });
    }, 400);

    // Loop interval
    setTimeout(runRetailVisualizer, 7500);
  };

  const retailContainer = document.getElementById('vis-retail');
  if ('IntersectionObserver' in window && retailContainer) {
    const retailObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runRetailVisualizer();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    retailObserver.observe(retailContainer);
  } else {
    runRetailVisualizer();
  }


  // 4. Car Price Prediction (Regression plot coordinates scatter)
  const scatterContainer = document.getElementById('car-scatter');
  const scatterLine = document.getElementById('car-line');

  // Hardcoded coordinate coordinates (percentage positions: bottom%, left%)
  const coordinates = [
    { bottom: 15, left: 10 },
    { bottom: 25, left: 22 },
    { bottom: 18, left: 34 },
    { bottom: 35, left: 42 },
    { bottom: 42, left: 50 },
    { bottom: 32, left: 60 },
    { bottom: 58, left: 68 },
    { bottom: 48, left: 78 },
    { bottom: 68, left: 88 },
    { bottom: 82, left: 92 }
  ];

  const runCarVisualizer = () => {
    if (!scatterContainer) return;

    // Clear old coordinate elements
    const oldDots = scatterContainer.querySelectorAll('.scatter-dot');
    oldDots.forEach(dot => dot.remove());

    // Reset regression line width
    if (scatterLine) scatterLine.style.width = '0%';

    // Generate scatter dots dynamically
    coordinates.forEach((coord, index) => {
      const dot = document.createElement('div');
      dot.className = 'scatter-dot';
      dot.style.bottom = `${coord.bottom}%`;
      dot.style.left = `${coord.left}%`;
      scatterContainer.appendChild(dot);

      // Staggered coordinate appearance (pop in)
      setTimeout(() => {
        dot.style.opacity = '1';
        dot.style.transform = 'translate(-50%, 50%) scale(1)';
      }, index * 120);
    });

    // Draw regression line once points are scattered
    setTimeout(() => {
      if (scatterLine) scatterLine.style.width = '105%';
    }, coordinates.length * 120 + 200);

    // Loop reset
    setTimeout(runCarVisualizer, 7000);
  };

  const carContainer = document.getElementById('vis-car');
  if ('IntersectionObserver' in window && carContainer) {
    const carObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCarVisualizer();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    carObserver.observe(carContainer);
  } else {
    runCarVisualizer();
  }


  // 5. COVID-19 Mortality (Age bands growing bars)
  const covidFills = [
    document.getElementById('covid-fill-1'),
    document.getElementById('covid-fill-2'),
    document.getElementById('covid-fill-3')
  ];

  const runCovidVisualizer = () => {
    covidFills.forEach(fill => {
      if (fill) fill.style.width = '0%';
    });

    setTimeout(() => {
      covidFills.forEach((fill) => {
        if (!fill) return;
        const targetWidth = fill.getAttribute('data-width-target') || '50%';
        fill.style.width = targetWidth;
      });
    }, 400);

    setTimeout(runCovidVisualizer, 6500);
  };

  const covidContainer = document.getElementById('vis-covid');
  if ('IntersectionObserver' in window && covidContainer) {
    const covidObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCovidVisualizer();
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    covidObserver.observe(covidContainer);
  } else {
    runCovidVisualizer();
  }

  // ==========================================================================
  // Interactive Chatbot Widget Engine
  // ==========================================================================
  const chatbotFab = document.getElementById('chatbot-fab');
  const chatbotWindow = document.getElementById('chatbot-window');
  const chatbotCloseBtn = document.getElementById('chatbot-close-btn');
  const chatbotMessages = document.getElementById('chatbot-messages');
  const chatbotInputForm = document.getElementById('chatbot-input-form');
  const chatbotInput = document.getElementById('chatbot-input');
  const chatbotChips = document.querySelectorAll('.chatbot-chip');

  // Toggle chatbot window visibility
  if (chatbotFab && chatbotWindow) {
    chatbotFab.addEventListener('click', () => {
      const isActive = chatbotWindow.classList.toggle('active');
      chatbotWindow.setAttribute('aria-hidden', !isActive);
      if (isActive && chatbotInput) {
        chatbotInput.focus();
      }
    });
  }

  if (chatbotCloseBtn && chatbotWindow) {
    chatbotCloseBtn.addEventListener('click', () => {
      chatbotWindow.classList.remove('active');
      chatbotWindow.setAttribute('aria-hidden', 'true');
    });
  }

  // Function to render messages in the chat history
  const appendChatMessage = (text, sender) => {
    if (!chatbotMessages) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `chatbot-message ${sender === 'user' ? 'user-msg' : 'bot-msg'}`;

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.innerHTML = text; // Safe support for bold tags and links

    msgDiv.appendChild(bubble);
    chatbotMessages.appendChild(msgDiv);

    // Scroll to bottom
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  };

  // Keyword matching engine for responses
  const getBotResponseText = (inputText) => {
    const text = inputText.toLowerCase();

    // Greeting match
    if (text.includes('hi') || text.includes('hello') || text.includes('hey') || text.includes('greetings') || text.includes('about')) {
      return "Hello! I am Shahzar's AI Assistant. Ask me anything about his qualifications, projects, or research!";
    }

    // Skills match
    if (text.includes('skill') || text.includes('stack') || text.includes('tool') || text.includes('python') || text.includes('sql') || text.includes('power bi') || text.includes('excel')) {
      return "Shahzar's technical toolkit includes:<br>• **SQL**: Structuring complex queries, database joins, and query optimization.<br>• **Power BI**: Developing end-to-end interactive reports, KPI dashboards, and ETL pipelines.<br>• **Python**: Data manipulation (Pandas, NumPy) and Machine Learning (Scikit-Learn).<br>• **Other platforms**: Microsoft Excel and Google Cloud Platform.";
    }

    // Projects match
    if (text.includes('project') || text.includes('sapphire') || text.includes('supply') || text.includes('retail') || text.includes('car') || text.includes('covid') || text.includes('work') || text.includes('case study')) {
      // Specific project sub-checks
      if (text.includes('sapphire')) {
        return "The **Sapphire AI Predictor** targets sizes S/M/L/XL during online checkout using a trained classification model. It is designed to intercept size-related returns (which average 30–40% in retail), cutting returns and logistics costs.";
      }
      if (text.includes('supply')) {
        return "The **Supply Chain Risk Model** analyzed 32,000+ shipment listings and supplier records using a Random Forest algorithm to predict delays, achieving **73.8% accuracy**.";
      }
      if (text.includes('retail')) {
        return "The **Online Retail Analytics** project created Python ETL scripts to transform complex data and compiled dashboard indicators mapping $9.7M in revenue across 38 countries.";
      }
      if (text.includes('car')) {
        return "The **Car Price ML Regression** research project engineered a predictive pipeline to automatically estimate fair market values using vehicle specifications and features.";
      }
      return "Here are Shahzar's key projects:<br>• **Sapphire AI Predictor**: Predicts customer sizes to cut return rates.<br>• **Supply Chain Delay Predictor**: Random Forest ML model predicting shipment delays.<br>• **Online Retail Dashboard**: Revenue and countries tracking KPI dashboard.<br>• **Car Price ML Regression**: Regression pipeline estimating listing valuations.<br>• **COVID Mortality Dashboard**: Epidemiological analysis of 198k+ patient records.<br>Type the name of any project to learn more!";
    }

    // Experience match
    if (text.includes('experience') || text.includes('history') || text.includes('ispr') || text.includes('society') || text.includes('job') || text.includes('intern') || text.includes('secretary')) {
      return "Shahzar's professional background covers:<br>• **Project Trainee** at Sapphire Retail (Present): Researching and building size prediction ML algorithms.<br>• **Research & Media Intern** at ISPR (Jul–Aug 2025): Excel modeling and public defense trends analysis.<br>• **General Secretary** at Superior Research Society (Feb 2026–Present): Coordinating Hackathons and technical workshops for 1,500+ attendees.<br>• **Student Voice Leader** at The Superior University: Modeling performance trends across 200+ students.";
    }

    // Contact match
    if (text.includes('contact') || text.includes('email') || text.includes('linkedin') || text.includes('hire') || text.includes('phone') || text.includes('address') || text.includes('location')) {
      return "You can get in touch with Shahzar through:<br>• **Email**: <a href='mailto:jappashehzar@gmail.com' style='color:#06b6d4;'>jappashehzar@gmail.com</a><br>• **LinkedIn**: <a href='https://linkedin.com/in/muhammadshahzar-nasir-208174249' target='_blank' style='color:#06b6d4;'>linkedin.com/in/muhammadshahzar-nasir</a><br>He is based in Lahore, Pakistan and open to Junior Data Analyst & Data Science roles!";
    }

    // Education match
    if (text.includes('education') || text.includes('degree') || text.includes('university') || text.includes('bscs') || text.includes('gpa') || text.includes('college') || text.includes('credentials')) {
      return "Shahzar recently completed his **Bachelor of Science in Computer Science (BSCS)** from The Superior University (2022–2026), focusing on AI, Machine Learning, and stats. He also holds Google Cloud certificates in Vertex AI Prompt Design and Foundational Data Analytics.";
    }

    // Publication match
    if (text.includes('publication') || text.includes('paper') || text.includes('tumor') || text.includes('mri') || text.includes('ethics') || text.includes('cybersecurity')) {
      return "Shahzar co-authored two research papers:<br>1. **DCNN and ResNet50 Automated Segmentation**: An AI model classifying MRI brain tumor types.<br>2. **Ethical Aspects in Cybersecurity**: Research outlining data protection frameworks and privacy standards.";
    }

    // Goodbye match
    if (text.includes('bye') || text.includes('goodbye') || text.includes('thanks') || text.includes('thank you')) {
      return "You're welcome! Let me know if you need anything else. Have a great day!";
    }

    // Fallback response
    return "I'm sorry, I didn't quite catch that. I am trained on Shahzar's resume. Try asking about his **'skills'**, **'projects'**, **'experience'**, **'education'**, or **'contact'** details!";
  };

  // Handle bot reply with simulated typing delay
  const handleBotResponse = (userText) => {
    if (!chatbotMessages) return;

    // 1. Create typing bubble
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chatbot-message bot-msg typing-indicator';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.innerHTML = `
      <div class="typing-dots">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;

    typingDiv.appendChild(bubble);
    chatbotMessages.appendChild(typingDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    // 2. Delayed reply
    setTimeout(() => {
      // Remove typing bubble
      typingDiv.remove();

      // Render actual matching response
      const response = getBotResponseText(userText);
      appendChatMessage(response, 'bot');
    }, 1000);
  };

  // Submit trigger handler
  if (chatbotInputForm && chatbotInput) {
    chatbotInputForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = chatbotInput.value.trim();
      if (!query) return;

      appendChatMessage(query, 'user');
      chatbotInput.value = '';
      handleBotResponse(query);
    });
  }

  // Click suggestions trigger handler
  chatbotChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const query = chip.getAttribute('data-query') || chip.textContent;
      appendChatMessage(query, 'user');
      handleBotResponse(query);
    });
  });
});
