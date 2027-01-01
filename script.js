// Global variable to hold fetched data
let siteData = null;

// --- COOKIE HELPERS ---
function setCookie(name, value, days) {
    let expires = "";
    if (days) {
        const date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "") + expires + "; path=/";
}

function getCookie(name) {
    const nameEQ = name + "=";
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

function eraseCookie(name) {
    document.cookie = name + '=; Max-Age=-99999999;';
}

// --- INIT ---
document.addEventListener("DOMContentLoaded", async () => {
    
    // 1. FETCH DATA
    try {
        const response = await fetch('/data.json');
        siteData = await response.json();
        
        // Once data is loaded, initialize everything
        populateStaticContent();
        initializeApp();
    } catch (error) {
        console.error("Error loading site data:", error);
    }
});

function populateStaticContent() {
    // 1. Header Company Info + Mobile Header Styling
    const header = document.getElementById('navbar');
    if (window.innerWidth <= 768 && header) {
        header.style.paddingInline = '4vw';
        header.children[0].style.gap = '0.8rem';
    } 
    else if (header) {
        header.style.paddingInline = '3vw';
        header.children[0].style.gap = '1rem';
    }

    const companyNameEls = document.querySelectorAll('.logo-text');
    companyNameEls.forEach(el => {
        el.innerHTML = `${siteData.company.name}`;
    });
    
    const companyLogos = document.querySelectorAll('.company-logo');
    companyLogos.forEach(img => img.src = siteData.company.logo_url);

    // 2. Games Dropdown
    const dropdown = document.querySelector('.dropdown-content');
    if (dropdown) {
        dropdown.innerHTML = ''; 
        siteData.games.forEach(game => {
            const link = document.createElement('a');
            link.href = game.link;
            link.innerText = game.title;
            dropdown.appendChild(link);
        });
    }

    // 3. Hero Section (Index Only)
    siteData.games.forEach((game, index) => {
        const panel = document.getElementById(`panel-${index + 1}`);
        if (panel) {
			if (game.bg_image.endsWith('.mp4')) {
				const video = document.createElement('video');
				video.src = game.bg_image;
				video.autoplay = true;
				video.loop = true;
				video.muted = true;
				video.playsInline = true;
				video.className = 'game-hero-bg-video';
				panel.appendChild(video);
			} else {
				panel.style.backgroundImage = `url('${game.bg_image}')`;
			}
            // Store the link as a data attribute for the click handler logic
            panel.dataset.link = game.link;
            const logoImg = panel.querySelector('.game-logo');
            if (logoImg) {
                logoImg.src = game.logo_image;
                logoImg.alt = game.title;
            }
        }
    });

	// 4. Scrolling Banner (About Page)
	const scrollingBannerInner = document.querySelector('.scrolling-banner-inner');
	if (scrollingBannerInner) {
		const mediaSet = document.createElement('div');
		mediaSet.className = 'scrolling-banner-set';
		siteData.games.forEach(game => {
			const mediaWrapper = document.createElement('div');
			mediaWrapper.className = 'scrolling-banner-item';
			if (game.bg_image.endsWith('.mp4')) {
				const video = document.createElement('video');
				video.src = game.bg_image;
				video.autoplay = true;
				video.loop = true;
				video.muted = true;
				video.playsInline = true;
				video.className = 'scrolling-banner-video';
				mediaWrapper.appendChild(video);
			} else {
				const img = document.createElement('img');
				img.src = game.bg_image;
				img.alt = game.title;
				img.className = 'scrolling-banner-image';
				mediaWrapper.appendChild(img);
			}
			mediaSet.appendChild(mediaWrapper);
		});
		scrollingBannerInner.replaceChildren(mediaSet, mediaSet.cloneNode(true));
		scrollingBannerInner.querySelectorAll('video').forEach(video => {
			video.autoplay = true;
			video.loop = true;
			video.muted = true;
			video.playsInline = true;
		});
	}

    // 5. Team Members
    const teamGrid = document.querySelector('.team-grid');
    if (teamGrid) {
        teamGrid.innerHTML = ''; 
        siteData.team_members.forEach(member => {
            const card = document.createElement('div');
            card.className = 'member-card';
			card.id = `${member.img_key}-card`;
            const imgSrc = siteData.images.team[member.img_key];
            
            card.innerHTML = `
                <img src="${imgSrc}" alt="${member.name}">
                <div class="member-info">
                    <h3>${member.name}</h3>
                    <p data-i18n="${member.role_key}"></p>
                </div>
            `;
            teamGrid.appendChild(card);
        });
    }

    // 6. Contact/Footer Email
    const contactEmail = document.querySelector('div.contact-wrapper p.email');
    if(contactEmail) contactEmail.innerText = `${siteData.company.email_press}`;
    const footerEmail = document.querySelector('footer p.email');
    if(footerEmail) footerEmail.innerText = siteData.company.email_press;
    
    const copyright = document.querySelector('.copyright');
    if(copyright) {
        copyright.innerText = `© ${siteData.company.copyright_year} ${siteData.company.name}.`;
    }

    // 7. Socials Links
    if (siteData.links && siteData.links.socials) {
        const discordLinks = document.querySelectorAll('a.discord_link');
        discordLinks.forEach(link => link.href = siteData.links.socials.discord);
        const steamLinks = document.querySelectorAll('a.steam.link');
        steamLinks.forEach(link => link.href = siteData.links.socials.steam);
        const youtubeLinks = document.querySelectorAll('a.youtube_link');
        youtubeLinks.forEach(link => link.href = siteData.links.socials.youtube);
        const instagramLinks = document.querySelectorAll('a.instagram_link');
        instagramLinks.forEach(link => link.href = siteData.links.socials.instagram);
    }
    
    // 8. Game Page Specifics
    const heroBg = document.querySelector('.game-hero-bg');
    if (heroBg) {
        const path = window.location.pathname;
        let filename = path.substring(path.lastIndexOf('/') + 1);
        // Handle case where path ends with a slash
        if (filename === '') {
            filename = path.substring(path.lastIndexOf('/', path.length - 2) + 1, path.length - 1);
        }
        // Handle case where filename includes .html, in which case purge it
        const cleanFilename = filename.endsWith('.html') ? filename.replace(".html", "") : filename;
        const game = siteData.games.find(g => g.id === cleanFilename);
        if (game) {
			if (game.bg_image.endsWith('.mp4')) {
				const video = document.createElement('video');
				video.src = game.bg_image;
				video.autoplay = true;
				video.loop = true;
				video.muted = true;
				video.playsInline = true;
				video.className = 'game-hero-bg-video';
				const gameHeader = document.querySelector('.game-header');
				gameHeader.appendChild(video);
				heroBg.style.backgroundImage = 'none'; // Remove any background image if video is present
			} else {
				heroBg.style.backgroundImage = `url('${game.bg_image}')`;
			}
			// if the game has a logo, set it in the hero section and remove the title text
			if (game.logo_image) {
				// remove the title text
				const titleTextEl = document.querySelector('.game-title-wrapper h1');
				if (titleTextEl) titleTextEl.style.display = 'none';
				// add the logo image
				const logoImg = document.createElement('img');
				logoImg.src = game.logo_image;
				logoImg.alt = game.title;
				const titleWrapper = document.querySelector('.game-title-wrapper');
				if (titleWrapper) titleWrapper.insertBefore(logoImg, titleWrapper.firstChild);
				const br = document.createElement('br');
				if (titleWrapper) titleWrapper.insertBefore(br, titleWrapper.firstChild.nextSibling);
			}
			if (game.id === 'integreat') {
				// Do nothing, the title is handled by the bopping letters script
			}
			else {
				const titleEl = document.querySelector('.game-title-wrapper h1');
				if(titleEl) titleEl.innerText = game.title;
			}
        }
        // Highlight this game's navbar link
        const dropdownContent = document.querySelector(".dropdown-content");
        const childrenArray =  Array.from(dropdownContent.children);
        const dropdownItem = childrenArray.find(g => g.innerText === game.title);
        dropdownItem.classList.toggle('active');
    }

    // 9. Change Tab Icon based on dark/light mode
    const favicon = document.getElementById('favicon');
    if (favicon) {
        const darkIcon = siteData.images.icons.favicon_dark;
        const lightIcon = siteData.images.icons.favicon_light;
        function updateFavicon() {
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                favicon.href = darkIcon;
            } else {
                favicon.href = lightIcon;
            }
        }
        updateFavicon();
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateFavicon);
    }
}

function initializeApp() {
    // --- LANGUAGE SETUP ---
    const langSelect = document.getElementById('lang-select');
    let currentLang = getCookie('nexus_lang');
    if (!currentLang) {
        const browserLang = navigator.language || navigator.userLanguage;
        currentLang = browserLang.split('-')[0];
    }
    if (!siteData.translations[currentLang]) currentLang = 'en';

    if (langSelect) langSelect.value = currentLang;
    updateLanguage(currentLang);

    // --- ANIMATION SETUP ---
    const animCheck = document.getElementById('anim-check');
    const animCookie = getCookie('nexus_anim');
    let animEnabled = true; 
    if (animCookie !== null) animEnabled = (animCookie === 'true');
    if (animCheck) animCheck.checked = animEnabled;
    toggleAnimations(animEnabled);

    // --- EVENT LISTENERS ---
    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            const newLang = e.target.value;
            setCookie('nexus_lang', newLang, 365);
            updateLanguage(newLang);
        });
    }

    if (animCheck) {
        animCheck.addEventListener('change', (e) => {
            const isChecked = e.target.checked;
            setCookie('nexus_anim', isChecked, 365);
            toggleAnimations(isChecked);
        });
    }

    const clearBtn = document.getElementById('clearCookies');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            eraseCookie('nexus_lang');
            eraseCookie('nexus_anim');
            alert('Cookies cleared! Reloading...');
            location.reload();
        });
    }

    // Settings Popup (Desktop)
    const settingsBtn = document.getElementById('settingsBtn');
    const settingsPopup = document.getElementById('settingsPopup');

    if(settingsBtn && settingsPopup) {
        settingsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            settingsPopup.classList.toggle('active');
        });
        document.addEventListener('click', (e) => {
            if (!settingsPopup.contains(e.target) && e.target !== settingsBtn) {
                settingsPopup.classList.remove('active');
            }
        });
    }

    // --- HAMBURGER MENU LOGIC ---
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const hamburgerIcon = document.getElementById('hamburgerIcon');
    const navElements = document.getElementById('navElements');
    
    if (hamburgerBtn && navElements) {
        hamburgerBtn.addEventListener('click', (e) => {
            // Toggle active-menu class for X animation
            e.preventDefault();
            hamburgerIcon.classList.toggle('active-menu');
            navElements.classList.toggle('active');
        });
    }

    // --- MOBILE NAV DROPDOWN CLICK LOGIC ---
    const dropdownTrigger = document.querySelector('.dropdown-trigger');
    if (dropdownTrigger) {
        dropdownTrigger.addEventListener('click', (e) => {
            // Only on mobile (simple check width)
            if (window.innerWidth <= 768) {
                e.stopPropagation();
                const content = dropdownTrigger.querySelector('.dropdown-content');
                content.classList.toggle('show');
                const dropdownIcon = dropdownTrigger.querySelector('.dropdown-icon');
                dropdownIcon.classList.toggle('open');
            }
        });
    }

    // Header Scroll Logic (Hide/Show)
    const navbar = document.getElementById('navbar');
    let lastScrollY = window.scrollY;

    window.addEventListener('scroll', () => {
        const currentScrollY = window.scrollY;
        if (currentScrollY > 50 && currentScrollY > lastScrollY) {
            navbar.classList.add('hidden');
            if(navElements) navElements.classList.remove('active');
            if(hamburgerIcon) hamburgerIcon.classList.remove('active-menu');
        } else if (currentScrollY < 10) {
            navbar.classList.remove('hidden');
        }
        lastScrollY = currentScrollY;
    });

    document.addEventListener('mousemove', (e) => {
        if (navbar.classList.contains('hidden') && e.clientY < 80) {
            navbar.classList.remove('hidden');
        }
    });

    // --- MOBILE HERO CAROUSEL ---
    initVerticalCarousel();

    // Scroll Animations (Observer)
    if (animEnabled) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = "1";
                    entry.target.style.transform = "translateY(0)";
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        const fadeElements = document.querySelectorAll('.text-box, .stat-box, .game-description, .member-card, .contact-wrapper');
        fadeElements.forEach(el => {
            el.style.opacity = "0";
            el.style.transform = "translateY(20px)";
            el.style.transition = "all 0.6s ease-out";
            observer.observe(el);
        });
    } else {
        document.querySelectorAll('.text-box, .stat-box, .game-description, .member-card, .contact-wrapper').forEach(el => {
            el.style.opacity = "1";
            el.style.transform = "none";
        });
    }

    // --- FULLSCREEN BUTTON LOGIC ---
    // Integreat Embed
    const integreatEmbed = document.getElementById('integreat-embed')
    if (integreatEmbed) {
        const fullscreenBtn = document.getElementById('fullscreenBtn');
        fullscreenBtn.addEventListener("click", (e) => {
            enterFullscreenIFrame(integreatEmbed)
        })
    }
}

// --- VERTICAL CAROUSEL LOGIC ---
function initVerticalCarousel() {
    const panels = Array.from(document.querySelectorAll('.game-panel'));
    if (panels.length === 0) return;

    // Configuration
    const focusedIndex = 0; // 0-based index (e.g., 2 means the 3rd panel is focused).
    let carouselInterval;
    let currentShift = 0; // Tracks rotation

    // Update layout based on current shift
    function updateCarousel() {
        // Only run logic on mobile
        if (window.innerWidth > 768) {
            // Reset styles for desktop
            panels.forEach(p => {
                p.style.top = '';
                p.style.height = '';
                p.style.zIndex = '';
                p.classList.remove('mobile-active');
            });
            const heroContainer = document.querySelector('.hero-container');
            if(heroContainer) {
                heroContainer.style.marginTop = 0;
                heroContainer.style.paddingTop = getComputedStyle(document.documentElement).getPropertyValue('--header-height');
                heroContainer.style.height = '100vh';
            }
            return;
        }

        // Container Margin Adjustment for Header
        const heroContainer = document.querySelector('.hero-container');
        if(heroContainer) {
            heroContainer.style.marginTop = getComputedStyle(document.documentElement).getPropertyValue('--header-height');
            heroContainer.style.paddingTop = '0';
            heroContainer.style.height = 'calc(100svh - var(--header-height))';
        }

        const total = panels.length;
        const focusSize = 50;
        // slotSize is the percent height for each non-focused panel; focused panel gets 50%
        const slotSize = total > 1 ? (100 - focusSize) / (total - 1) : 50;
        
        panels.forEach((panel, index) => {
            // Calculate where this panel sits in the visual order
            // (index + shift) % total handles the rotation
            let visualIndex = (index + currentShift) % total;
            if (visualIndex < 0) visualIndex += total;

            // Remove focus class by default
            panel.classList.remove('mobile-active');

            // Logic for Top, Height, and Focus
            if (visualIndex === focusedIndex) {
                // Focused Panel: sits at the start of the bottom half and occupies 50%
                panel.style.top = (slotSize * focusedIndex) + '%';
                panel.style.height = focusSize + '%'; // Takes up focuzSize space
                panel.style.zIndex = 10;
                panel.classList.add('mobile-active');
            } else if (visualIndex < focusedIndex) {
                // Panels Above: stack in the top half
                panel.style.top = (slotSize * visualIndex) + '%';
                panel.style.height = slotSize + '%';
                panel.style.zIndex = 1;
            } else {
                // Panels Below: stack in the bottom half below the focused panel if any
                panel.style.top = (focusSize + (slotSize * (visualIndex - 1))) + '%';
                panel.style.height = slotSize + '%';
                panel.style.zIndex = 1;
            }
            // Adjust for header height
            //if(panel.style.top) {
            //    panel.style.top = 'calc(var(--header-height) + ' + panel.style.top + ')';
            //}
        });
    }

    // Auto Rotate
    function startRotation() {
        carouselInterval = setInterval(() => {
            currentShift--; 
            updateCarousel();
        }, 4000); // Rotate every 4 seconds
    }

    function stopRotation() {
        clearInterval(carouselInterval);
    }

    // Initial Render
    updateCarousel();
    startRotation();

    // Handle Resize
    window.addEventListener('resize', updateCarousel);

    // Handle Clicks
    panels.forEach((panel, index) => {
        panel.addEventListener('click', (e) => {
            if (window.innerWidth > 768) return; // Let standard link behavior work on desktop

            e.preventDefault(); // Stop immediate link navigation
            stopRotation(); // Stop auto rotation on interaction

            const total = panels.length;
            let visualIndex = (index + currentShift) % total;
            if (visualIndex < 0) visualIndex += total;

            if (visualIndex === focusedIndex) {
                // It was already focused, go to link
                window.location.href = panel.dataset.link;
            } else {
                // It was contracted, rotate it into focus
                // Calculate how much we need to shift to make this index === focusedIndex
                // Diff = focusedIndex - visualIndex
                const diff = focusedIndex - visualIndex;
                currentShift += diff;
                updateCarousel();
                
                // Restart rotation after a delay of inactivity
                setTimeout(() => {
                    stopRotation(); 
                    startRotation();
                }, 6000);
            }
        });
    });
}

function enterFullscreenIFrame(iframe) {
    if (iframe) {
        if (iframe.requestFullscreen) {
            iframe.requestFullscreen();
        } else if (iframe.webkitRequestFullscreen) { /* Safari */
            iframe.webkitRequestFullscreen();
        } else if (iframe.msRequestFullscreen) { /* IE11 */
            iframe.msRequestFullscreen();
        }
    }
}

function updateLanguage(lang) {
    if (!siteData || !siteData.translations) return;
    
    const data = siteData.translations[lang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (data[key]) {
            el.innerText = data[key];
        }
    });
}

function toggleAnimations(enabled) {
    if (!enabled) {
        document.body.classList.add('no-anim');
    } else {
        document.body.classList.remove('no-anim');
    }
}