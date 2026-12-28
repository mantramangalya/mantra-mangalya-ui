import { findPhones, loadList, type Guest, type Venue } from '../lib/sheet.ts';

const root = document.querySelector<HTMLElement>('#venue-lists');
if (root) setup(root);

function setup(root: HTMLElement) {
  const locale = root.dataset.locale!;
  const select = root.querySelector<HTMLSelectElement>('#district')!;
  const allLabel = select.options[0].text;

  const known = new Map<string, string>();
  for (const [en, kn, label] of JSON.parse(root.dataset.names!) as string[][]) {
    known.set(en.toLowerCase(), label);
    known.set(kn, label);
  }
  /** The district in the page's language, or as typed in the sheet when it is not in the list. */
  const districtName = (value = '') => known.get(value.trim().toLowerCase()) ?? value.trim();

  const clone = (id: string) =>
    document
      .querySelector<HTMLTemplateElement>(id)!
      .content.firstElementChild!.cloneNode(true) as HTMLElement;

  let venues: Venue[] | undefined;
  let guests: Guest[] | undefined;

  const section = (list: string) => {
    const element = root.querySelector<HTMLElement>(`[data-list="${list}"]`)!;
    return {
      rows: element.querySelector<HTMLElement>('[data-rows]')!,
      state: element.querySelector<HTMLElement>('[data-state]')!,
    };
  };

  const inDistrict = (row: { district?: string }) =>
    !select.value || districtName(row.district) === select.value;

  function venueCard(venue: Venue): HTMLElement {
    const card = clone('#venue-template');
    const values = { ...venue, district: districtName(venue.district) };
    card.querySelectorAll<HTMLElement>('[data-field]').forEach((element) => {
      const value = String(values[element.dataset.field as keyof Venue] ?? '').trim();
      if (value) element.textContent = value;
      else element.remove();
    });

    const call = card.querySelector<HTMLAnchorElement>('[data-call]')!;
    for (const phone of findPhones(String(venue.contact ?? ''))) {
      const link = call.cloneNode() as HTMLAnchorElement;
      link.href = `tel:${phone.tel}`;
      link.textContent = `${call.dataset.call} ${phone.label}`;
      call.before(link);
    }
    call.remove();

    const place = [venue.venue, venue.address, venue.district].filter(Boolean).join(', ');
    card.querySelector<HTMLAnchorElement>('[data-map]')!.href =
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
    return card;
  }

  function guestGroups(rows: Guest[]): HTMLElement[] {
    const groups = new Map<string, Guest[]>();
    for (const guest of rows) {
      const name = districtName(guest.district);
      groups.set(name, [...(groups.get(name) ?? []), guest]);
    }
    return [...groups]
      .sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b, locale)))
      .map(([name, people]) => {
        const group = clone('#group-template');
        group.querySelector('h3')!.textContent = name || group.dataset.other!;
        group.querySelector('ul')!.append(
          ...people.map((guest) => {
            const item = clone('#guest-template');
            item.querySelector('strong')!.textContent = guest.name!;
            item.querySelector('span')!.textContent = guest.profession ?? '';
            return item;
          }),
        );
        return group;
      });
  }

  function draw() {
    if (venues) {
      const { rows, state } = section('venues');
      const visible = venues.filter(inDistrict);
      rows.replaceChildren(...visible.map(venueCard));
      state.textContent = visible.length ? '' : state.dataset.empty!;
    }
    if (guests) {
      const { rows, state } = section('guests');
      const visible = guests.filter(inDistrict);
      rows.replaceChildren(...guestGroups(visible));
      state.textContent = visible.length ? '' : state.dataset.empty!;
    }
  }

  /** Offers only districts that have a venue or a guest. */
  function updateDistricts() {
    const chosen = select.value;
    const names = new Set(
      [...(venues ?? []), ...(guests ?? [])].map((row) => districtName(row.district)),
    );
    names.delete('');
    const sorted = [...names].sort((a, b) => a.localeCompare(b, locale));
    select.replaceChildren(new Option(allLabel, ''), ...sorted.map((name) => new Option(name)));
    if (names.has(chosen)) select.value = chosen;
  }

  const fail = (list: string) => () => {
    const { state } = section(list);
    state.textContent = state.dataset.error!;
  };

  select.addEventListener('change', draw);
  void loadList(
    root.dataset.api!,
    'venues',
    (rows) => {
      venues = rows.filter((row) => row?.venue);
      updateDistricts();
      draw();
    },
    fail('venues'),
  );
  void loadList(
    root.dataset.api!,
    'guests',
    (rows) => {
      guests = rows.filter((row) => row?.name);
      updateDistricts();
      draw();
    },
    fail('guests'),
  );
}
