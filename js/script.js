(function () {
    const STORAGE_KEY = 'gralgunea_a11y_v1';
    const DEFAULT_STATE = {
        theme: 'dark',
        fontScale: 1,
        highContrast: false,
        colorblind: 'none'
    };

    const MIN_SCALE = 0.85;
    const MAX_SCALE = 1.45;
    const STEP_SCALE = 0.1;

    const htmlEl = document.documentElement;
    const themeBtn = document.getElementById('btn-theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const themeLabel = document.getElementById('theme-label');
    const fontDecBtn = document.getElementById('btn-font-dec');
    const fontResetBtn = document.getElementById('btn-font-reset');
    const fontIncBtn = document.getElementById('btn-font-inc');
    const contrastBtn = document.getElementById('btn-contrast-toggle');
    const colorblindSelect = document.getElementById('select-colorblind');
    const resetAllBtn = document.getElementById('btn-a11y-reset');

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...DEFAULT_STATE };
            return { ...DEFAULT_STATE, ...JSON.parse(raw) };
        } catch (_) {
            return { ...DEFAULT_STATE };
        }
    }

    function saveState(state) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (_) {
            // Ignorar localStorage errorea
        }
    }

    let state = loadState();

    function applyState() {
        // 1. Modu argia / iluna
        htmlEl.setAttribute('data-bs-theme', state.theme === 'dark' ? 'dark' : 'light');
        if (themeIcon && themeLabel) {
            if (state.theme === 'dark') {
                themeIcon.textContent = '☀️';
                themeLabel.textContent = 'Modu argia';
            } else {
                themeIcon.textContent = '🌙';
                themeLabel.textContent = 'Modu iluna';
            }
        }

        // 2. Letra tamaina
        const cleanScale = Number(state.fontScale.toFixed(2));
        htmlEl.style.setProperty('--font-scale', cleanScale);
        htmlEl.classList.toggle('a11y-font-large', cleanScale >= 1.2);

        // 3. Kontraste handia
        htmlEl.classList.toggle('a11y-high-contrast', Boolean(state.highContrast));
        if (contrastBtn) {
            contrastBtn.setAttribute('aria-pressed', String(Boolean(state.highContrast)));
            contrastBtn.classList.toggle('active', Boolean(state.highContrast));
            contrastBtn.textContent = state.highContrast
                ? '✓ Kontraste altua aktibo'
                : '◐ Kontraste handia';
        }

        // 4. Daltonismo mota
        htmlEl.classList.remove(
            'a11y-vision-protanopia',
            'a11y-vision-deuteranopia',
            'a11y-vision-tritanopia'
        );
        if (['protanopia', 'deuteranopia', 'tritanopia'].includes(state.colorblind)) {
            htmlEl.classList.add(`a11y-vision-${state.colorblind}`);
        }
        if (colorblindSelect) {
            colorblindSelect.value = state.colorblind;
        }

        saveState(state);
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            applyState();
        });
    }

    if (fontDecBtn) {
        fontDecBtn.addEventListener('click', () => {
            state.fontScale = Math.max(MIN_SCALE, state.fontScale - STEP_SCALE);
            applyState();
        });
    }

    if (fontResetBtn) {
        fontResetBtn.addEventListener('click', () => {
            state.fontScale = 1;
            applyState();
        });
    }

    if (fontIncBtn) {
        fontIncBtn.addEventListener('click', () => {
            state.fontScale = Math.min(MAX_SCALE, state.fontScale + STEP_SCALE);
            applyState();
        });
    }

    if (contrastBtn) {
        contrastBtn.addEventListener('click', () => {
            state.highContrast = !state.highContrast;
            applyState();
        });
    }

    if (colorblindSelect) {
        colorblindSelect.addEventListener('change', (e) => {
            state.colorblind = e.target.value;
            applyState();
        });
    }

    if (resetAllBtn) {
        resetAllBtn.addEventListener('click', () => {
            state = { ...DEFAULT_STATE };
            applyState();
        });
    }

    const calendarDays = document.getElementById('calendar-days');
    const calendarMonth = document.getElementById('calendar-month');
    const eventModal = document.getElementById('calendar-event-modal');
    const eventModalTitle = document.getElementById('calendar-event-title');
    const eventModalDetails = document.getElementById('calendar-event-details');
    if (calendarDays && calendarMonth && eventModal && eventModalTitle && eventModalDetails) {
        const previousButton = document.getElementById('calendar-previous');
        const nextButton = document.getElementById('calendar-next');
        const todayButton = document.getElementById('calendar-today');
        const today = new Date();
        let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthNames = [
            'urtarrila', 'otsaila', 'martxoa', 'apirila', 'maiatza', 'ekaina',
            'uztaila', 'abuztua', 'iraila', 'urria', 'azaroa', 'abendua'
        ];

        const events = [
            { month: 9, day: 15, type: 'request', label: 'Matrikula / eskaera', call: '1. deialdia', detail: 'Urriaren erdialdera arte' },
            { month: 9, day: 31, type: 'delivery', label: 'Memoria / posterra', call: '1. deialdia', detail: 'Urriaren amaierara arte' },
            { month: 10, day: 5, type: 'defense', label: 'Defentsa', call: '1. deialdia', detail: 'Azaroaren hasieran' },
            { month: 1, day: 5, type: 'request', label: 'Matrikula / eskaera', call: '2. deialdia', detail: 'Otsailaren hasierara arte' },
            { month: 1, day: 7, type: 'delivery', label: 'Memoria / posterra', call: '2. deialdia', detail: 'Otsailaren lehen astera arte' },
            { month: 1, day: 25, type: 'defense', label: 'Defentsa', call: '2. deialdia', detail: 'Otsailaren amaieran' },
            { month: 5, day: 14, type: 'request', label: 'Matrikula / eskaera', call: '3. deialdia', detail: 'Ekainaren bigarren astera arte' },
            { month: 5, day: 20, type: 'delivery', label: 'Memoria / posterra', call: '3. deialdia', detail: 'Ekainaren erdialdera arte' },
            { month: 6, day: 15, type: 'defense', label: 'Defentsa', call: '3. deialdia', detail: 'Uztailaren erdialdean' },
            { month: 8, day: 5, type: 'request', label: 'Matrikula / eskaera', call: '4. deialdia', detail: 'Irailaren hasierara arte' },
            { month: 8, day: 7, type: 'delivery', label: 'Memoria / posterra', call: '4. deialdia', detail: 'Irailaren lehen astera arte' },
            { month: 8, day: 25, type: 'defense', label: 'Defentsa', call: '4. deialdia', detail: 'Irailaren amaieran' }
        ];
        const eventClasses = {
            request: 'text-bg-primary',
            delivery: 'text-bg-success',
            defense: 'text-bg-warning'
        };

        function renderCalendar() {
            const year = visibleMonth.getFullYear();
            const month = visibleMonth.getMonth();
            const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const daysInPreviousMonth = new Date(year, month, 0).getDate();
            const rows = [];

            calendarMonth.textContent = `${monthNames[month]} ${year}`;

            for (let week = 0; week < 6; week += 1) {
                const cells = [];
                for (let weekday = 0; weekday < 7; weekday += 1) {
                    const cellIndex = week * 7 + weekday;
                    const dayOffset = cellIndex - firstWeekday + 1;
                    let day;
                    let cellDate;
                    let outsideMonth = false;

                    if (dayOffset < 1) {
                        day = daysInPreviousMonth + dayOffset;
                        cellDate = new Date(year, month - 1, day);
                        outsideMonth = true;
                    } else if (dayOffset > daysInMonth) {
                        day = dayOffset - daysInMonth;
                        cellDate = new Date(year, month + 1, day);
                        outsideMonth = true;
                    } else {
                        day = dayOffset;
                        cellDate = new Date(year, month, day);
                    }

                    const dayEvents = events.filter((event) =>
                        event.month === cellDate.getMonth() && event.day === day
                    );
                    const isToday = cellDate.toDateString() === today.toDateString();
                    const cellClasses = [
                        outsideMonth ? 'text-body-secondary opacity-50' : '',
                        isToday ? 'table-primary' : '',
                        'align-top'
                    ].filter(Boolean).join(' ');
                    const eventMarkup = dayEvents.map((event) =>
                        `<span class="badge d-block mt-1 text-wrap ${eventClasses[event.type]} calendar-event" title="${event.detail}">${event.label}</span>`
                    ).join('');
                    const dateLabel = `${day}. ${monthNames[cellDate.getMonth()]} ${cellDate.getFullYear()}`;
                    const dayContent =
                        `<span class="d-block mb-1${isToday ? ' fw-bold' : ''}">${day}</span>${eventMarkup}`;

                    if (dayEvents.length > 0) {
                        const dateValue = `${cellDate.getFullYear()}-${String(cellDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const eventLabels = dayEvents.map((event) => event.label).join(', ');
                        cells.push(
                            `<td class="${cellClasses}"${isToday ? ' aria-current="date"' : ''}>` +
                            `<button type="button" class="calendar-day-button d-block w-100 h-100 p-0 border-0 bg-transparent text-start text-body focus-ring rounded-1" data-calendar-date="${dateValue}" ` +
                            `aria-label="${dateLabel}: ${eventLabels}. Xehetasunak ikusi">${dayContent}</button></td>`
                        );
                    } else {
                        cells.push(
                            `<td class="${cellClasses}"${isToday ? ' aria-current="date"' : ''}>${dayContent}</td>`
                        );
                    }
                }
                rows.push(`<tr>${cells.join('')}</tr>`);
            }

            calendarDays.innerHTML = rows.join('');
        }

        calendarDays.addEventListener('click', (clickEvent) => {
            const dayButton = clickEvent.target.closest('[data-calendar-date]');
            if (!dayButton) return;

            const [year, month, day] = dayButton.dataset.calendarDate.split('-').map(Number);
            const dayEvents = events.filter((event) =>
                event.month === month - 1 && event.day === day
            );
            if (dayEvents.length === 0) return;

            eventModalTitle.textContent = `${day}. ${monthNames[month - 1]} ${year}`;
            eventModalDetails.replaceChildren();
            dayEvents.forEach((event) => {
                const eventDetails = document.createElement('div');
                eventDetails.className = 'mb-3';

                const label = document.createElement('span');
                label.className = `badge ${eventClasses[event.type]}`;
                label.textContent = event.label;

                const description = document.createElement('p');
                description.className = 'text-secondary mt-2 mb-0';
                description.textContent = `${event.call}: epe orientagarria — ${event.detail}.`;

                eventDetails.append(label, description);
                eventModalDetails.append(eventDetails);
            });

            bootstrap.Modal.getOrCreateInstance(eventModal).show();
        });

        if (previousButton) {
            previousButton.addEventListener('click', () => {
                visibleMonth.setMonth(visibleMonth.getMonth() - 1);
                renderCalendar();
            });
        }

        if (nextButton) {
            nextButton.addEventListener('click', () => {
                visibleMonth.setMonth(visibleMonth.getMonth() + 1);
                renderCalendar();
            });
        }

        if (todayButton) {
            todayButton.addEventListener('click', () => {
                visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                renderCalendar();
            });
        }

        renderCalendar();
    }

    applyState();
})();