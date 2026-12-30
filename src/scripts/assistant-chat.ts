/** The conversation inside the wedding assistant: menu, planner, venues, answers and sending. */
import { buildPayload } from '../lib/api.ts';
import { findAnswers, isGreeting, type Answer } from '../lib/answers.ts';
import type { AssistantData } from '../lib/assistant.ts';
import {
  buildPlan,
  dateLimits,
  isWeddingDate,
  parseDay,
  type PageLink,
  type PlanAnswers,
  type PlanGroup,
} from '../lib/plan.ts';
import { findPhones, inDistrict, loadList, type Guest, type Venue } from '../lib/sheet.ts';
import { normalisePhone } from '../lib/validation.ts';
import { setupSimpleForm } from './simple-form.ts';

interface Saved {
  answers: PlanAnswers;
  done: string[];
}
type Option = { label: string; run: () => void; look?: 'strong' | 'plain' };

const SAVED = 'mm_plan';
const QUESTIONS = ['date', 'district', 'guests', 'venue', 'reader'] as const;
const GUESTS_SHOWN = 5;

/** Makes an element. Text is always added as text, never as HTML. */
function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.append(...children);
  return element;
}

export function startChat(panel: HTMLElement, data: AssistantData) {
  const { text, links } = data;
  const log = panel.querySelector<HTMLElement>('[data-log]')!;
  const ask = panel.querySelector<HTMLFormElement>('[data-ask]')!;
  const allAnswers = data.faq.flatMap((group) => group.items);
  let saved = readSaved();

  /* ---------- Saved plan ---------- */

  function readSaved(): Saved | null {
    try {
      const value: Saved | null = JSON.parse(localStorage.getItem(SAVED) ?? 'null');
      const answers = value?.answers;
      const complete =
        answers &&
        (['guests', 'venue', 'reader'] as const).every((key) => answers[key] in text.choices[key]);
      return complete && Array.isArray(value.done) ? value : null;
    } catch {
      return null;
    }
  }

  function save(value: Saved | null) {
    saved = value;
    try {
      if (value) localStorage.setItem(SAVED, JSON.stringify(value));
      else localStorage.removeItem(SAVED);
    } catch {
      // Storage can be blocked; the plan then lasts until the page is closed.
    }
  }

  /* ---------- Parts of a message ---------- */

  const fill = (template: string, values: Record<string, string | number>) =>
    template.replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''));

  const says = (words: string) => make('p', 'says', words);

  const button = ({ label, run, look }: Option) => {
    const element = make('button', `option ${look ?? ''}`.trim(), label);
    element.type = 'button';
    element.addEventListener('click', run);
    return element;
  };

  const anchor = ({ href, label }: PageLink, className = 'option') => {
    const element = make('a', className, label);
    element.href = href;
    return element;
  };

  const options = (...items: (Option | HTMLElement)[]) =>
    make(
      'div',
      'options',
      ...items.map((item) => (item instanceof HTMLElement ? item : button(item))),
    );

  const mainMenu = (): Option => ({
    label: text.menu.main,
    look: 'plain',
    run: () => reply(text.menu.main, showMenu),
  });

  const teamLinks = () => [
    anchor({ href: links.callback, label: text.callback }),
    anchor({ href: links.query, label: text.query }),
  ];

  /** Adds a message and moves there, so keyboard and screen reader users continue from it. */
  function add(...children: Node[]): HTMLElement {
    const turn = make('div', 'turn', ...children);
    turn.tabIndex = -1;
    log.append(turn);
    reveal(turn);
    turn.focus({ preventScroll: true });
    return turn;
  }

  /** Scrolls to the start of a message, keeping what the visitor chose just above it. */
  function reveal(turn: HTMLElement) {
    const previous = turn.previousElementSibling as HTMLElement | null;
    log.scrollTop = (previous?.classList.contains('row') ? previous : turn).offsetTop - 80;
  }

  /** Shows what the visitor chose, then the next message. */
  function reply(words: string, next: () => void) {
    log.append(make('div', 'row', make('p', 'typed', words)));
    next();
  }

  /* ---------- Menu ---------- */

  function showMenu() {
    const { menu } = text;
    const open = (label: string, run: () => void): Option => ({
      label,
      run: () => reply(label, run),
    });
    add(
      says(text.greeting),
      options(
        saved
          ? { ...open(menu.saved, showPlan), look: 'strong' }
          : { ...open(menu.plan, () => startPlanner()), look: 'strong' },
        open(menu.venue, askVenueDistrict),
        open(menu.code, showCode),
        open(menu.files, () =>
          add(says(text.filesText), options(...data.files.map((f) => anchor(f)), mainMenu())),
        ),
        open(menu.faq, showTopics),
        open(menu.team, () => add(says(text.teamText), options(...teamLinks(), mainMenu()))),
      ),
      make('p', 'small', text.privacy),
    );
  }

  function showCode() {
    const file = (href: string, label: string) => {
      const element = anchor({ href, label });
      element.download = `${links.codeWord.split('/').pop()!.replace('.docx', '')}.${href.split('.').pop()}`;
      return element;
    };
    add(
      says(text.codeText),
      options(
        anchor({ href: links.codeRead, label: text.codeRead }),
        file(links.codePdf, text.codePdf),
        file(links.codeWord, text.codeWord),
        mainMenu(),
      ),
    );
  }

  /* ---------- Questions and answers ---------- */

  const question = (item: Answer): Option => ({
    label: item.question,
    run: () => reply(item.question, () => showAnswer(item)),
  });

  function showTopics() {
    add(
      says(text.faqText),
      options(
        ...data.faq.map((group): Option => ({
          label: group.title,
          run: () =>
            reply(group.title, () =>
              add(
                says(text.faqGroup),
                options(...group.items.map(question), {
                  label: text.otherTopics,
                  look: 'plain',
                  run: () => reply(text.otherTopics, showTopics),
                }),
              ),
            ),
        })),
        mainMenu(),
      ),
    );
  }

  function showAnswer(item: Answer, related: Answer[] = []) {
    add(
      make('div', 'says', make('h3', '', item.question), make('p', '', item.answer)),
      options(...item.links.map((link) => anchor(link))),
      ...(related.length
        ? [make('p', 'small', text.related), options(...related.map(question))]
        : []),
      options(
        { label: text.menu.faq, look: 'plain', run: () => reply(text.menu.faq, showTopics) },
        mainMenu(),
      ),
    );
  }

  ask.addEventListener('submit', (event) => {
    event.preventDefault();
    const field = ask.elements.namedItem('question') as HTMLInputElement;
    const typed = field.value.trim();
    if (!typed) return;
    field.value = '';
    reply(typed, () => {
      if (isGreeting(typed)) return showMenu();
      const [best, ...others] = findAnswers(typed, allAnswers);
      if (best) showAnswer(best, others);
      else add(says(text.noAnswer), options(...teamLinks(), mainMenu()));
    });
  });

  /* ---------- Planner ---------- */

  /** "14 March 2027" in both languages. */
  const formatDay = (date: Date) => {
    const month = new Intl.DateTimeFormat(`${data.locale}-IN`, { month: 'long' }).format(date);
    return `${date.getDate()} ${month} ${date.getFullYear()}`;
  };

  const districtLabel = (en: string) =>
    data.districts.find((district) => district.en === en)?.label ?? text.undecided;

  const answerLabel = (key: (typeof QUESTIONS)[number], answers: PlanAnswers): string => {
    if (key === 'date') {
      const day = parseDay(answers.date);
      return day ? formatDay(day) : text.undecided;
    }
    if (key === 'district')
      return answers.district ? districtLabel(answers.district) : text.undecided;
    return (text.choices[key] as Record<string, string>)[answers[key]];
  };

  /** A field with a "Next" button. `read` returns an error message, or continues. */
  function pick(
    label: string,
    field: HTMLInputElement | HTMLSelectElement,
    read: () => string | void,
  ) {
    const problem = make('p', 'problem');
    problem.setAttribute('role', 'alert');
    const row = make('form', 'pick', make('label', '', label, field), problem);
    row.noValidate = true;
    const next = make('button', 'option strong', text.next);
    problem.before(next);
    row.addEventListener('submit', (event) => {
      event.preventDefault();
      problem.textContent = read() ?? '';
    });
    return row;
  }

  function districtField(chosen = '') {
    const field = make('select');
    field.append(
      new Option(text.districtError.replace(/\.$/, ''), ''),
      ...data.districts.map(({ en, label }) => new Option(label, en)),
    );
    field.value = chosen;
    return field;
  }

  function startPlanner() {
    const answers: Partial<Record<(typeof QUESTIONS)[number], string>> = {};
    /** Where each question starts, so "Back" can remove what came after it. */
    const starts: (ChildNode | null)[] = [];

    const askQuestion = (index: number) => {
      if (index === QUESTIONS.length) {
        save({ answers: answers as PlanAnswers, done: [] });
        showPlan();
        return;
      }
      const key = QUESTIONS[index];
      starts[index] = log.lastChild;
      const answer = (value: string) => {
        turn.querySelectorAll('.options, .pick').forEach((part) => part.remove());
        answers[key] = value;
        reply(answerLabel(key, answers as PlanAnswers), () => askQuestion(index + 1));
      };
      const back: Option[] = index
        ? [
            {
              label: text.back,
              look: 'plain',
              run: () => {
                const keep = starts[index - 1];
                while (log.lastChild && log.lastChild !== keep) log.lastChild.remove();
                askQuestion(index - 1);
              },
            },
          ]
        : [mainMenu()];

      const parts: Node[] = [];
      if (key === 'date') {
        const field = make('input');
        field.type = 'date';
        Object.assign(field, dateLimits(new Date()));
        field.value = answers.date ?? '';
        parts.push(
          pick(text.dateLabel, field, () => {
            if (!isWeddingDate(field.value, new Date())) return text.dateError;
            answer(field.value);
          }),
        );
      } else if (key === 'district') {
        const field = districtField(answers.district);
        parts.push(
          pick(text.districtLabel, field, () => {
            if (!field.value) return text.districtError;
            answer(field.value);
          }),
        );
      }
      const choices: Option[] =
        key === 'date' || key === 'district'
          ? [{ label: text.undecided, run: () => answer('') }]
          : Object.entries(text.choices[key]).map(([value, label]) => ({
              label,
              run: () => answer(value),
            }));
      const turn = add(
        make('p', 'small', fill(text.progress, { n: index + 1 })),
        says(text.questions[key]),
        ...parts,
        options(...choices, ...back),
      );
    };
    askQuestion(0);
  }

  /* ---------- The plan ---------- */

  const groupTitle = (group: PlanGroup) =>
    group.by ? `${group.title} (${fill(text.by, { date: formatDay(group.by) })})` : group.title;

  const currentPlan = (answers: PlanAnswers) =>
    buildPlan(data.parts, answers, new Date(), text.now);

  function showPlan() {
    if (!saved) return startPlanner();
    const { answers } = saved;
    const plan = currentPlan(answers);

    // Only the newest copy of the plan stays, so ticks cannot differ between two copies.
    log.querySelectorAll('[data-plan]').forEach((old) => old.remove());

    const facts = make('dl', 'facts');
    for (const key of QUESTIONS)
      facts.append(make('dt', '', text.summary[key]), make('dd', '', answerLabel(key, answers)));

    const parts = plan.map((group) => {
      const list = make('ul');
      for (const item of group.items) {
        const box = make('input');
        box.type = 'checkbox';
        box.checked = saved!.done.includes(item.id);
        box.addEventListener('change', () => {
          const done = new Set(saved?.done);
          if (box.checked) done.add(item.id);
          else done.delete(item.id);
          if (saved) save({ ...saved, done: [...done] });
        });
        const row = make('li', '', make('label', '', box, make('span', '', item.title)));
        for (const line of item.text) row.append(make('p', 'more', line));
        if (item.id === 'early-venue' && answers.district)
          row.append(
            make(
              'p',
              'more',
              button({
                label: fill(text.venuesIn, { district: districtLabel(answers.district) }),
                run: () => showVenues(answers.district),
              }),
            ),
          );
        else if (item.link) row.append(make('p', 'more', anchor(item.link, '')));
        list.append(row);
      }
      return make(
        'section',
        group.now ? 'part now' : 'part',
        make('h3', '', groupTitle(group)),
        list,
      );
    });

    const whatsapp = anchor({
      href: `https://wa.me/?text=${encodeURIComponent(shareText(answers, plan))}`,
      label: text.whatsapp,
    });
    whatsapp.target = '_blank';
    whatsapp.rel = 'noopener';
    whatsapp.classList.add('strong');

    const turn = add(
      make('h3', '', text.planTitle),
      facts,
      make('p', 'small', text.planSaved),
      ...parts,
      options(
        whatsapp,
        { label: text.print, run: printPlan },
        { label: text.sendTeam, run: () => reply(text.sendTeam, showSendForm) },
        { label: text.restart, run: () => reply(text.restart, confirmRestart) },
        mainMenu(),
      ),
    );
    turn.dataset.plan = '';
  }

  /** Short enough for a WhatsApp link: the steps of the day itself are left out. */
  function shareText(answers: PlanAnswers, plan: PlanGroup[]): string {
    const lines = [
      `*${text.planTitle}*`,
      ...(['date', 'district', 'guests'] as const).map(
        (key) => `${text.summary[key]}: ${answerLabel(key, answers)}`,
      ),
    ];
    for (const group of plan) {
      if (group.id === 'day') continue;
      lines.push('', `*${groupTitle(group)}*`, ...group.items.map((item) => `- ${item.title}`));
    }
    return [...lines, '', new URL(links.codeRead, 'https://mantramangalya.in').href].join('\n');
  }

  function printPlan() {
    const root = document.documentElement;
    root.setAttribute('data-print-plan', '');
    window.addEventListener('afterprint', () => root.removeAttribute('data-print-plan'), {
      once: true,
    });
    window.print();
  }

  function confirmRestart() {
    add(
      says(text.restartConfirm),
      options(
        {
          label: text.restartYes,
          run: () => {
            save(null);
            log.replaceChildren();
            startPlanner();
          },
        },
        { label: text.restartNo, run: () => reply(text.restartNo, showPlan) },
      ),
    );
  }

  function showSendForm() {
    // Field ids must stay unique, so an earlier copy of the form is removed.
    log.querySelector('.send')?.closest('.turn')?.remove();
    const form = panel
      .querySelector<HTMLTemplateElement>('#assistant-form')!
      .content.firstElementChild!.cloneNode(true) as HTMLFormElement;
    form.querySelector<HTMLSelectElement>('[name="place"]')!.value = saved?.answers.district ?? '';
    add(says(text.sendIntro), form, options(mainMenu()));
    setupSimpleForm(form, {
      url: data.apiUrl,
      text: {
        submit: text.sendTeam,
        sending: text.sending,
        success: text.sendSuccess,
        failure: text.failure,
        duplicate: text.failure,
        errors: text.errors,
      },
      tidy: { phone: normalisePhone },
      build: (values) => {
        const answers = saved!.answers;
        const summary = QUESTIONS.map(
          (key) => `${text.summary[key]}: ${answerLabel(key, answers)}`,
        );
        const topic = answers.reader === 'help' ? 'Someone to conduct wedding' : 'General guidance';
        return buildPayload(
          {
            ...values,
            topic,
            message: [values.help.trim(), '', text.planTitle, ...summary].join('\n'),
          },
          data.locale,
        );
      },
    });
  }

  /* ---------- Venues and guests from the Google Sheet ---------- */

  function askVenueDistrict() {
    const field = districtField(saved?.answers.district);
    add(
      says(text.questions.district),
      pick(text.districtLabel, field, () => {
        if (!field.value) return text.districtError;
        showVenues(field.value);
      }),
      options(mainMenu()),
    );
  }

  const rowsOf = <K extends 'venues' | 'guests'>(list: K) =>
    new Promise<(K extends 'venues' ? Venue : Guest)[]>((resolve, reject) => {
      let latest: unknown[] | undefined;
      void loadList(
        data.apiUrl,
        list,
        (rows) => (latest = rows),
        () => reject(new Error(list)),
      ).then(() => latest && resolve(latest as (K extends 'venues' ? Venue : Guest)[]));
    });

  function venueRow(venue: Venue) {
    const row = make('li', 'venue', make('strong', '', String(venue.venue)));
    if (venue.address) row.append(make('p', '', String(venue.address)));
    for (const phone of findPhones(String(venue.contact ?? '')))
      row.append(
        anchor({ href: `tel:${phone.tel}`, label: `${text.venueCall} ${phone.label}` }, ''),
      );
    const place = [venue.venue, venue.address, venue.district].filter(Boolean).join(', ');
    const map = anchor(
      {
        href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`,
        label: text.venueMap,
      },
      '',
    );
    map.target = '_blank';
    map.rel = 'noopener';
    row.append(map);
    return row;
  }

  function showVenues(en: string) {
    const chosen = data.districts.find((district) => district.en === en)!;
    const full = anchor({ href: links.venues, label: text.allVenues });
    reply(chosen.label, async () => {
      const waiting = add(says(text.loading));
      try {
        const [venues, guests] = await Promise.all([rowsOf('venues'), rowsOf('guests')]);
        const places = venues.filter((row) => row?.venue && inDistrict(row.district, chosen));
        const people = guests.filter((row) => row?.name && inDistrict(row.district, chosen));
        const parts: Node[] = places.length
          ? [
              make('h3', '', fill(text.venuesIn, { district: chosen.label })),
              make('ul', '', ...places.map(venueRow)),
            ]
          : [says(fill(text.noVenue, { district: chosen.label }))];
        if (people.length) {
          const shown = people
            .slice(0, GUESTS_SHOWN)
            .map(({ name, profession }) =>
              make('li', '', make('strong', '', String(name)), profession ? `, ${profession}` : ''),
            );
          parts.push(make('h3', '', text.guestsIn), make('ul', '', ...shown));
          if (people.length > GUESTS_SHOWN)
            parts.push(
              make('p', 'small', fill(text.moreGuests, { n: people.length - GUESTS_SHOWN })),
            );
        }
        waiting.replaceChildren(
          ...parts,
          options(full, ...(places.length ? [] : teamLinks()), mainMenu()),
        );
      } catch {
        waiting.replaceChildren(says(text.venueError), options(full, ...teamLinks(), mainMenu()));
      }
      // The list may arrive after the visitor has moved on.
      if (waiting === log.lastElementChild) reveal(waiting);
    });
  }

  showMenu();
}
