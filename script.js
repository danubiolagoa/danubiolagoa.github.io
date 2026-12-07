document.addEventListener('DOMContentLoaded', function() {
    // Language Toggle System
    let translations = {};
    let currentLang = localStorage.getItem('lang') || 'pt';
    let twInstance = null;
    let lastWeeksData = null; // Guardar dados do gráfico localmente para tradução instantânea

    // Load translations
    async function loadTranslations() {
        try {
            const response = await fetch('translations.json?v=20261204', { cache: 'no-cache' });
            translations = await response.json();
            applyTranslations();
        } catch (error) {
            console.error('Error loading translations:', error);
        }
    }

    // Apply translations to elements
    function applyTranslations() {
        // Text content
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[currentLang] && translations[currentLang][key]) {
                el.textContent = translations[currentLang][key];
            }
        });

        // Placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (translations[currentLang] && translations[currentLang][key]) {
                el.setAttribute('placeholder', translations[currentLang][key]);
            }
        });

        // Update document SEO tags dynamically
        if (translations[currentLang]) {
            if (translations[currentLang]['seo.title']) {
                document.title = translations[currentLang]['seo.title'];
                
                const ogTitle = document.querySelector('meta[property="og:title"]');
                if (ogTitle) ogTitle.setAttribute('content', translations[currentLang]['seo.title']);
            }
            if (translations[currentLang]['seo.description']) {
                const metaDesc = document.querySelector('meta[name="description"]');
                if (metaDesc) metaDesc.setAttribute('content', translations[currentLang]['seo.description']);
                
                const ogDesc = document.querySelector('meta[property="og:description"]');
                if (ogDesc) ogDesc.setAttribute('content', translations[currentLang]['seo.description']);
            }
        }

        // Re-renderizar gráfico de contribuições no idioma atual se os dados já estiverem carregados
        if (lastWeeksData) {
            const container = document.querySelector('.calendar');
            if (container) {
                renderCustomGraph(container, lastWeeksData);
            }
        }

        // Update lang toggle button
        updateLangButton();

        // Update HTML lang attribute
        document.documentElement.lang = currentLang;

        // Update typewriter words
        if (twInstance && translations[currentLang] && translations[currentLang]['typewriter.words']) {
            const wordsStr = translations[currentLang]['typewriter.words'];
            const wordsArr = wordsStr.split(',').map(s => s.trim());
            twInstance.updateWords(wordsArr);
        }
    }

    // Update language toggle button
    function updateLangButton() {
        const langToggle = document.querySelector('.lang-toggle');
        const langIcon = langToggle?.querySelector('.lang-icon');
        if (langIcon) {
            // Se o idioma atual for PT, mostra a bandeira US para indicar a troca
            langIcon.textContent = currentLang === 'pt' ? '🇺🇸' : '🇧🇷';
        }
        if (langToggle) {
            langToggle.setAttribute('title', currentLang === 'pt' ? 'Change to English' : 'Mudar para Português');
        }
    }

    // Initialize language
    loadTranslations();

    // Language toggle event
    const langToggle = document.querySelector('.lang-toggle');
    if (langToggle) {
        langToggle.addEventListener('click', function() {
            currentLang = currentLang === 'pt' ? 'en' : 'pt';
            localStorage.setItem('lang', currentLang);
            applyTranslations();
        });
    }

    // Console Easter Egg
    console.log(
        '%cPare! 🛑 Você encontrou a área secreta dos devs! 🕵️‍♂️\n' +
        '%cSe você está aqui, provavelmente sabe o que está fazendo... ou está apenas curioso. 👀\n' +
        '%cGostou do que viu? Vamos trabalhar juntos! 🚀\n' +
        '%cEmail: danubiolagoa@gmail.com',
        'color: #ff5252; font-size: 24px; font-weight: bold; text-shadow: 2px 2px 0px #000;',
        'color: #4facfe; font-size: 16px; margin-top: 10px;',
        'color: #00f260; font-size: 16px; margin-top: 5px; font-weight: bold;',
        'color: #fff; font-size: 14px; margin-top: 5px; padding: 5px; background: #333; border-radius: 4px;'
    );

    // Pixel Mode Toggle
    const pixelToggle = document.querySelector('.pixel-toggle');
    const body = document.body;
    
    // Check local storage
    if (localStorage.getItem('pixelMode') === 'enabled') {
        body.classList.add('pixel-mode');
        updatePixelButton();
    }
    
    if (pixelToggle) {
        pixelToggle.addEventListener('click', function() {
            body.classList.toggle('pixel-mode');
            
            if (body.classList.contains('pixel-mode')) {
                localStorage.setItem('pixelMode', 'enabled');
            } else {
                localStorage.setItem('pixelMode', 'disabled');
            }
            updatePixelButton();
        });
    }

    function updatePixelButton() {
        if (pixelToggle) {
            const isPixel = body.classList.contains('pixel-mode');
            pixelToggle.innerHTML = isPixel ? '<span class="pixel-icon">✨</span>' : '<span class="pixel-icon">👾</span>';
            pixelToggle.setAttribute('title', isPixel ? 'Voltar ao Modo Moderno' : 'Ativar Modo Pixel Art');
        }
    }

    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (menuToggle) {
        menuToggle.setAttribute('aria-expanded', 'false');

        menuToggle.addEventListener('click', function() {
            const isOpen = navMenu.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    // Close menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
            if (menuToggle) {
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        });
    });

    window.addEventListener('resize', function() {
        if (window.innerWidth > 768 && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            if (menuToggle) {
                menuToggle.setAttribute('aria-expanded', 'false');
            }
        }
    });

    // Typing Effect (pauses when tab is hidden or hero is offscreen)
    class TypeWriter {
        constructor(element, words, wait = 3000) {
            this.element = element;
            this.words = words;
            this.txt = '';
            this.wordIndex = 0;
            this.wait = parseInt(wait, 10);
            this.isDeleting = false;
            this.isPaused = false;
            this.timerId = null;
            this.type();
        }

        type() {
            if (this.isPaused) return;
            if (!this.words || this.words.length === 0) {
                this.timerId = setTimeout(() => this.type(), 500);
                return;
            }
            const current = this.wordIndex % this.words.length;
            const fullTxt = this.words[current];

            if (this.isDeleting) {
                this.txt = fullTxt.substring(0, this.txt.length - 1);
            } else {
                this.txt = fullTxt.substring(0, this.txt.length + 1);
            }

            this.element.textContent = this.txt;

            let typeSpeed = 100;

            if (this.isDeleting) {
                typeSpeed /= 2;
            }

            if (!this.isDeleting && this.txt === fullTxt) {
                typeSpeed = this.wait;
                this.isDeleting = true;
            } else if (this.isDeleting && this.txt === '') {
                this.isDeleting = false;
                this.wordIndex++;
                typeSpeed = 500;
            }

            this.timerId = setTimeout(() => this.type(), typeSpeed);
        }

        pause() {
            this.isPaused = true;
            if (this.timerId) {
                clearTimeout(this.timerId);
                this.timerId = null;
            }
        }

        resume() {
            if (!this.isPaused) return;
            this.isPaused = false;
            this.type();
        }

        updateWords(newWords) {
            this.words = newWords;
            this.wordIndex = 0;
            this.isDeleting = false;
            this.txt = '';
        }
    }

    const typingText = document.querySelector('.typing-text');
    if (typingText) {
        twInstance = new TypeWriter(typingText, []);
        // initial words will be loaded by applyTranslations -> updateWords

        let isHeroVisible = true;
        const syncTypeWriterState = () => {
            if (document.hidden || !isHeroVisible) {
                twInstance.pause();
            } else {
                twInstance.resume();
            }
        };

        document.addEventListener('visibilitychange', syncTypeWriterState);

        const heroSection = document.querySelector('.hero');
        if (heroSection) {
            const heroObserver = new IntersectionObserver((entries) => {
                isHeroVisible = entries[0].isIntersecting;
                syncTypeWriterState();
            }, { threshold: 0.05 });
            heroObserver.observe(heroSection);
        }
    }

    // Intersection Observer for animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries, obs) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                obs.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements
    document.querySelectorAll('.reveal, .skill-card, .project-card').forEach(el => {
        el.classList.add('reveal');
        observer.observe(el);
    });

    // Header scroll effect (passive + class toggle)
    const header = document.querySelector('.header');
    if (header) {
        let isScrolled = false;
        const updateHeader = () => {
            const shouldBeScrolled = window.scrollY > 100;
            if (shouldBeScrolled !== isScrolled) {
                isScrolled = shouldBeScrolled;
                header.classList.toggle('header--scrolled', isScrolled);
            }
        };
        updateHeader();
        window.addEventListener('scroll', updateHeader, { passive: true });
    }

    // Active navigation link via IntersectionObserver (avoids layout thrashing on scroll)
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    if (sections.length && navLinks.length) {
        const navObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach(link => {
                        link.classList.toggle('active', link.getAttribute('href') === '#' + id);
                    });
                }
            });
        }, {
            rootMargin: '-25% 0px -65% 0px',
            threshold: 0
        });

        sections.forEach(section => navObserver.observe(section));
    }

    // Form submission & accessible validation
    const contactForm = document.querySelector('.contact-form');
    const formStatus = document.getElementById('form-status');
    
    if (contactForm) {
        const formFields = contactForm.querySelectorAll('input[required], textarea[required]');
        formFields.forEach(field => {
            const syncValidity = () => {
                if (field.matches(':user-invalid') || (!field.validity.valid && field.dataset.touched === 'true')) {
                    field.setAttribute('aria-invalid', 'true');
                } else {
                    field.removeAttribute('aria-invalid');
                }
            };
            field.addEventListener('blur', () => {
                field.dataset.touched = 'true';
                syncValidity();
            });
            field.addEventListener('input', syncValidity);
        });

        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const btn = contactForm.querySelector('button[type="submit"]');
            const t = translations[currentLang] || {};
            const originalText = t['contact.form.send'] || btn.textContent;
            const sendingText = t['contact.form.sending'] || (currentLang === 'en' ? 'Sending...' : 'Enviando...');
            const sentText = t['contact.form.sent'] || (currentLang === 'en' ? 'Message Sent!' : 'Mensagem Enviada!');
            const errorText = t['contact.form.error'] || (currentLang === 'en' ? 'Failed to send' : 'Erro no envio');
            
            btn.textContent = sendingText;
            btn.disabled = true;
            if (formStatus) {
                formStatus.textContent = sendingText;
                formStatus.className = 'form-status';
            }

            fetch(contactForm.action, {
                method: 'POST',
                body: new FormData(contactForm),
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    btn.textContent = sentText;
                    btn.style.background = '#22c55e';
                    if (formStatus) {
                        formStatus.textContent = sentText;
                        formStatus.className = 'form-status is-success';
                    }
                    contactForm.reset();
                    formFields.forEach(f => {
                        delete f.dataset.touched;
                        f.removeAttribute('aria-invalid');
                    });
                } else {
                    btn.textContent = errorText;
                    btn.style.background = '#ef4444';
                    if (formStatus) {
                        formStatus.textContent = errorText;
                        formStatus.className = 'form-status is-error';
                    }
                }
            })
            .catch(error => {
                console.error('Erro:', error);
                btn.textContent = errorText;
                btn.style.background = '#ef4444';
                if (formStatus) {
                    formStatus.textContent = errorText;
                    formStatus.className = 'form-status is-error';
                }
            })
            .finally(() => {
                setTimeout(() => {
                    btn.textContent = originalText;
                    btn.style.background = '';
                    btn.disabled = false;
                }, 3000);
            });
        });
    }

    // Skill bars animation
    const skillBars = document.querySelectorAll('.skill-card');
    
    const skillObserver = new IntersectionObserver(function(entries, obs) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const progressBar = entry.target.querySelector('.skill-progress');
                if (progressBar) {
                    const width = progressBar.style.getPropertyValue('--progress');
                    progressBar.style.width = '0';
                    setTimeout(() => {
                        progressBar.style.width = width;
                    }, 100);
                }
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    skillBars.forEach(bar => {
        skillObserver.observe(bar);
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            e.preventDefault();
            if (!href || href === '#') return;
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Parallax fallback only when CSS Scroll-Driven Animations are not supported
    if (!CSS.supports('animation-timeline', 'scroll()')) {
        const hero = document.querySelector('.hero');
        if (hero) {
            let parallaxTicking = false;
            window.addEventListener('scroll', function() {
                if (parallaxTicking) return;
                parallaxTicking = true;
                requestAnimationFrame(() => {
                    const scrolled = window.scrollY;
                    if (scrolled < window.innerHeight) {
                        hero.style.backgroundPositionY = scrolled * 0.5 + 'px';
                    }
                    parallaxTicking = false;
                });
            }, { passive: true });
        }
    }

    // Contact Mini-Cards Animation (single shared IntersectionObserver)
    const contactCards = document.querySelectorAll('.contact-mini-card');
    if (contactCards.length) {
        const cardIndices = new WeakMap();
        const contactObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const index = cardIndices.get(entry.target) || 0;
                    setTimeout(() => {
                        entry.target.style.opacity = '1';
                        entry.target.style.transform = 'translateX(0)';
                    }, index * 150);
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        contactCards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateX(-20px)';
            card.style.transition = 'all 0.5s ease forwards';
            cardIndices.set(card, index);
            contactObserver.observe(card);
        });
    }

    // ID Card 3D Effect with Glare
    const card = document.getElementById('id-card');
    if (card) {
        card.addEventListener('mousemove', (e) => {
            // Disable on mobile/touch devices
            if (window.innerWidth <= 768) return;

            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 15;
            const rotateY = (centerX - x) / 15;
            
            card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            
            // Update mouse position for glare effect
            const mouseX = (x / rect.width) * 100;
            const mouseY = (y / rect.height) * 100;
            card.style.setProperty('--mouse-x', `${mouseX}%`);
            card.style.setProperty('--mouse-y', `${mouseY}%`);
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'rotateX(0deg) rotateY(0deg)';
            card.style.setProperty('--mouse-x', '50%');
            card.style.setProperty('--mouse-y', '50%');
        });
    }

    // GitHub Stats and Contribution Graph
    const GITHUB_USERNAME = 'danubiolagoa';

    // Formatar data em string amigável dependendo do idioma
    function formatDateString(dateStr) {
        if (!dateStr) return '';
        const d = new Date(dateStr + 'T00:00:00');
        const day = d.getDate();
        const month = d.getMonth();
        const year = d.getFullYear();
        
        const monthNames = currentLang === 'pt'
            ? ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
            : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            
        return currentLang === 'pt'
            ? `${day} de ${monthNames[month]} de ${year}`
            : `${monthNames[month]} ${day}, ${year}`;
    }

    // Converter dados planos da API em semanas agrupadas para unificar com o formato local
    function convertFlatToWeeks(contributions) {
        const sorted = [...contributions].sort((a, b) => a.date.localeCompare(b.date));
        if (sorted.length === 0) return [];
        
        const firstDate = new Date(sorted[0].date + 'T00:00:00');
        const firstDayOfWeek = firstDate.getDay(); // 0 é Domingo
        
        const paddedDays = [];
        if (firstDayOfWeek > 0) {
            for (let i = 0; i < firstDayOfWeek; i++) {
                const padDate = new Date(firstDate);
                padDate.setDate(firstDate.getDate() - (firstDayOfWeek - i));
                const dateStr = padDate.toISOString().split('T')[0];
                paddedDays.push({ date: dateStr, count: 0, level: 0 });
            }
        }
        
        const allDays = [...paddedDays, ...sorted];
        
        const weeks = [];
        for (let i = 0; i < allDays.length; i += 7) {
            const week = allDays.slice(i, i + 7);
            while (week.length < 7) {
                const lastDay = new Date(week[week.length - 1].date + 'T00:00:00');
                lastDay.setDate(lastDay.getDate() + 1);
                const dateStr = lastDay.toISOString().split('T')[0];
                week.push({ date: dateStr, count: 0, level: 0 });
            }
            weeks.push(week);
        }
        return weeks;
    }

    // Render Contribution Graph
    async function renderContributionGraph() {
        const container = document.querySelector('.calendar');
        if (!container) return;

        // 1. Tentar carregar localmente de github-stats.json (muito mais rápido, estável e imune a CORS/rate limiting)
        try {
            const localResponse = await fetch('github-stats.json');
            if (localResponse.ok) {
                const data = await localResponse.json();
                
                // Atribuir total ao contador
                const commitsEl = document.getElementById('github-commits');
                if (commitsEl) commitsEl.textContent = data.totalContributions || 0;
                
                if (data.weeks && data.weeks.length > 0) {
                    lastWeeksData = data.weeks;
                    renderCustomGraph(container, lastWeeksData);
                    return;
                }
            }
        } catch (localErr) {
            console.warn("Falha ao carregar github-stats.json local:", localErr);
        }

        // 2. Fallback: tentar API externa do GitHub Contributions
        const year = new Date().getFullYear();
        try {
            const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=${year}`);
            if (!response.ok) throw new Error('Falha ao buscar contribuições da API externa');
            
            const data = await response.json();
            const yearStr = year.toString();
            const totalCommits = data.total && data.total[yearStr] ? data.total[yearStr] : 0;
            
            // Atribuir total ao contador
            const commitsEl = document.getElementById('github-commits');
            if (commitsEl) commitsEl.textContent = totalCommits;

            const contributions = data.contributions || [];
            if (contributions.length === 0) {
                throw new Error('Lista de contribuições vazia');
            }
            
            lastWeeksData = convertFlatToWeeks(contributions);
            renderCustomGraph(container, lastWeeksData);
            
        } catch (err) {
            console.error("Erro no fallback de API externa de contribuições:", err);
            // 3. Fallback de último nível: mostrar imagem estática de contribuições do ano corrente
            container.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--gray);">
                    <p data-i18n="github.loading.graph">${currentLang === 'pt' ? 'Gráfico de contribuições' : 'Contribution graph'}</p>
                    <div class="github-chart-wrapper" style="margin-top: 1rem;">
                        <img src="https://ghchart.rshah.org/${year}/${GITHUB_USERNAME}"
                             alt="GitHub Contributions ${year}"
                             style="width: 100%; max-width: 100%; height: auto;" />
                    </div>
                </div>
            `;
        }
    }
    
    // Renderizar gráfico baseado na grid estruturada de semanas (evita totalmente erros de alinhamento)
    function renderCustomGraph(container, weeks) {
        if (!weeks || weeks.length === 0) return;
        
        let html = '<div class="contribution-graph-container">';
        
        // Labels dos meses com posicionamento dinâmico e preciso
        const monthNames = currentLang === 'pt'
            ? ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
            : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            
        html += '<div class="months-row" style="display: grid; grid-template-columns: repeat(' + weeks.length + ', 12px); gap: 3px; position: relative;">';
        let lastMonth = -1;
        for (let i = 0; i < weeks.length; i++) {
            const firstDayOfWeek = new Date(weeks[i][0].date + 'T00:00:00');
            const currentMonth = firstDayOfWeek.getMonth();
            if (currentMonth !== lastMonth) {
                html += `<span class="month" style="grid-column-start: ${i + 1}; text-align: left; width: auto; display: inline-block; white-space: nowrap;">${monthNames[currentMonth]}</span>`;
                lastMonth = currentMonth;
            }
        }
        html += '</div>';
        
        // Grid de contribuições
        html += '<div class="graph-grid">';
        for (let i = 0; i < weeks.length; i++) {
            html += '<div class="week-column">';
            const weekDays = weeks[i];
            for (let day = 0; day < 7; day++) {
                const dayData = weekDays[day] || { count: 0, level: 0, date: '' };
                const count = dayData.count || 0;
                const level = dayData.level || 0;
                const date = dayData.date || '';
                
                const tooltipText = currentLang === 'pt'
                    ? `${count === 0 ? 'Sem' : count} contribuições em ${formatDateString(date)}`
                    : `${count === 0 ? 'No' : count} contributions on ${formatDateString(date)}`;
                    
                html += `<div class="day-cell level-${level}" title="${tooltipText}"></div>`;
            }
            html += '</div>';
        }
        html += '</div>';
        
        // Legenda
        html += '<div class="graph-legend">';
        html += `<span>${currentLang === 'pt' ? 'Menos' : 'Less'}</span>`;
        for (let i = 0; i <= 4; i++) {
            html += `<div class="legend-cell level-${i}"></div>`;
        }
        html += `<span>${currentLang === 'pt' ? 'Mais' : 'More'}</span>`;
        html += '</div>';
        
        html += '</div>';
        container.innerHTML = html;
    }

    // Inicializar carregamento do gráfico
    renderContributionGraph();

    async function fetchGitHubStats() {
        try {
            // 1. Fetch user profile for total repos
            const profileResponse = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}`);
            if (!profileResponse.ok) throw new Error('Falha ao buscar perfil');
            const profileData = await profileResponse.json();
            
            const reposEl = document.getElementById('github-repos');
            if (reposEl) reposEl.textContent = profileData.public_repos || 0;

            // 2. Fetch repositories for stars and languages
            // Limit 100, sort by pushed (most recent activity first)
            const reposResponse = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed`);
            if (!reposResponse.ok) throw new Error('Falha ao buscar repositórios');
            const repos = await reposResponse.json();

            // Calculate Stars (sum of stargazers_count from all fetched repos)
            const totalStars = repos.reduce((acc, repo) => acc + (repo.stargazers_count || 0), 0);
            const starsEl = document.getElementById('github-stars');
            if (starsEl) starsEl.textContent = totalStars;

            // Calculate Languages
            const languages = {};
            repos.forEach(repo => {
                if (repo.language) {
                    languages[repo.language] = (languages[repo.language] || 0) + 1;
                }
            });

            // Sort by usage (descending)
            const sortedLangs = Object.entries(languages)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5); // Top 5

            const languagesList = document.getElementById('languages-list');
            
            if (languagesList) {
                if (sortedLangs.length === 0) {
                    languagesList.innerHTML = '<div class="lang-item">Nenhuma linguagem encontrada</div>';
                } else {
                    languagesList.innerHTML = sortedLangs.map(([lang, count]) => `
                        <div class="lang-item">
                            <span class="lang-color" style="background: ${getLangColor(lang)}"></span>
                            ${lang}
                        </div>
                    `).join('');
                }
            }

        } catch (error) {
            console.error('GitHub stats fetch error:', error);
            // Fallback: mostrar mensagem de erro visível nos cards
            const reposEl = document.getElementById('github-repos');
            const starsEl = document.getElementById('github-stars');
            const langsEl = document.getElementById('languages-list');
            if (reposEl) reposEl.textContent = '!';
            if (starsEl) starsEl.textContent = '!';
            if (langsEl) langsEl.innerHTML = '<div class="lang-item" style="color: var(--gray); font-size: 0.85rem;">Erro ao carregar</div>';
        }
    }
    
    function getLangColor(lang) {
        const colors = {
            'JavaScript': '#f7df1e',
            'TypeScript': '#3178c6',
            'HTML': '#e34c26',
            'CSS': '#563d7c',
            'Python': '#3776ab',
            'Java': '#b07219',
            'React': '#61dafb',
            'Angular': '#dd0031',
            'Vue': '#4fc08d',
            'PHP': '#4F5D95',
            'C#': '#178600',
            'Shell': '#89e051',
            'Dart': '#00B4AB',
            'Go': '#00ADD8',
            'Rust': '#dea584'
        };
        return colors[lang] || '#6366f1';
    }

    // Initialize stats
    fetchGitHubStats();

    // Image Modal Logic
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById("img01");
    const captionText = document.getElementById("caption");
    const closeBtn = document.querySelector(".modal-close");

    if (modal && modalImg) {
        const closeModal = () => {
            if (typeof modal.close === 'function' && modal.open) {
                modal.close();
            } else {
                modal.removeAttribute('open');
            }
        };

        // Add click event to all project and certificate cards
        const cards = document.querySelectorAll('.project-card, .certificate-card');
        cards.forEach(card => {
            card.addEventListener('click', function(e) {
                // Prevent opening if clicking on a link or button
                if (e.target.closest('a') || e.target.closest('button')) return;
                
                const img = this.querySelector('img');
                if (img) {
                    modalImg.src = img.src;
                    modalImg.alt = img.alt || "Visualização";
                    captionText.textContent = img.alt || "Visualização";
                    if (typeof modal.showModal === 'function') {
                        modal.showModal();
                    } else {
                        modal.setAttribute('open', '');
                    }
                }
            });
        });

        // Close button
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }

        // Light dismiss fallback when clicking backdrop/dialog outside content
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                closeModal();
            }
        });
    } else {
        console.error('Modal elements not found!');
    }

    // Email Copy to Clipboard Logic
    const emailCard = document.getElementById('contact-email-card');
    if (emailCard) {
        emailCard.addEventListener('click', function() {
            const email = "danubiolagoa@gmail.com";
            navigator.clipboard.writeText(email).then(() => {
                showToast(currentLang === 'pt' ? 'E-mail copiado para a área de transferência!' : 'Email copied to clipboard!');
            }).catch(err => {
                console.error('Could not copy email: ', err);
            });
        });
    }

    // Custom Toast Function
    function showToast(message) {
        // Remove existing toast if present
        const existingToast = document.querySelector('.toast-notification');
        if (existingToast) {
            if (typeof existingToast.hidePopover === 'function' && existingToast.matches(':popover-open')) {
                existingToast.hidePopover();
            }
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.setAttribute('popover', 'manual');
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        toast.textContent = message;
        document.body.appendChild(toast);

        if (typeof toast.showPopover === 'function') {
            toast.showPopover();
        }

        // Slide in and then slide out
        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            toast.classList.add('hide');
            setTimeout(() => {
                if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) {
                    toast.hidePopover();
                }
                toast.remove();
            }, 300);
        }, 3000);
    }
});
