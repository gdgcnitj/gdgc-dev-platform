# Website design

Use a clear Google design language for the club home page.
Use Google Sans, white surfaces, flat shapes, and the supplied brand colors.
Keep each section easy to read.

The [supplied brand guide](design/brand-guidelines.md) records the reference images.
The [content guide](homepage-content.md) explains how to update events and photos.

## Design references

- [Google I/O](https://io.google/2026/): heading hierarchy, event cards, and simple actions.
- [Google Sans](https://design.google/library/google-sans-flex-font): the Google type family.
- [GDG Guelph](https://www.gdgguelph.com/): clear community information and section order.
- [GDG IIIT Kalyani](https://gdg-website-blue.vercel.app/): small graphic details and club personality.

These are design references.
The implementation uses original artwork and this club's content.

## Page order

| Section | Purpose | Design |
| --- | --- | --- |
| Hero | Introduce the club and its purpose | White field with a faint grid, large sans-serif heading, two actions, animated flat artwork |
| Department strip | Divide the hero from the sections | Tilted dark band with the eight department names scrolling slowly |
| Our events | Show upcoming and past events | Blue grid field, one large event card first, smaller cards after it, and a slim note when nothing is scheduled |
| Departments and leads | Show all eight departments and their leads | Yellow grid field with a slanted top edge. Portrait first, then name, domain, short description, and profile links |
| Faculty coordinators | Show the faculty who coordinate the chapter | Light gray field after the student leads. Heading on the left, two cards on the right: portrait, name, title, and email |
| Gallery | Show life in the community | Green grid field with a slanted top edge. One large photo beside four smaller photos |
| Common questions | Answer questions about taking part | Light gray field before the footer with native disclosure controls |
| Footer | Give visitors a next step and key links | Plain dark panel with the invitation, club identity, social channels, and grouped links |

## Sections and dividers

Give each section one field color: blue, yellow, green, light gray, then `#222222`.
Draw a faint white grid on each field.
Set the main heading of a colored section directly on its field, aligned left (`SectionHeading`).
Use white headings on blue and `#222222` headings on yellow, green, and gray.
Put cards, buttons, small headings, and body text on white surfaces.
White text on brand blue only passes contrast at large sizes.
On yellow, use `#222222` text.
Divide fields with the tilted department strip and slanted top edges.

Use one events section.
Do not add a second event archive under "Wall of Fame".
Do not add "Behind the Pixels".

## Color

Use the six colors in the supplied brand guide.
Use the four accent colors for artwork and category markers.
Use pale versions of these colors for image placeholders.
Use `#222222` for primary text.
Use `#5F6368` for secondary text.
Use `#1967D2` for buttons and links that require readable text on white.
This darker blue is a UI color. It does not replace the brand blue.

Do not use color alone to identify a department or an event category.
Show its name beside the icon or color marker.

## Type

Use Google Sans on every page. It is the only font the site loads.
The local Latin font file is in `app/fonts/google-sans/`.
Keep its source note and license with the file.

Use responsive headings.
The hero reaches `88px` on a wide screen.
Section headings on a color field reach `68px`. Other section headings reach `52px`.
Use `13px` or more for all text.
Use sentence case for headings, labels, and buttons.
Do not put a small label above a page heading. Let the heading start the page.
Show an event's type beside its date and venue.
Use normal tracking for body text and controls.
Use tighter tracking for large headings.
The supplied board gives reference sizes. It is not the mobile type scale.

## Section rules

### Hero

Use a short purpose statement.
Keep "Join the community" and "Explore events" visible.
Use the original flat SVG when no community photo is available.
Each tile has one small loop: the code brackets breathe, the asterisk turns, the green tiles rotate, and the arrow nudges.
Keep the heading readable immediately.
Keep the green tile cells square so each quarter circle rotates inside its cell.
Do not generate realistic faces or student portraits.

## Motion

Section headings rise and cards scale in as they scroll into view.
Browsers with scroll-driven animations use CSS `animation-timeline: view()`.
Other browsers use the reveal fallback in `components/home/home-motion.tsx`.
Portraits only fade, so names and domains stay still.
Turn off all nonessential motion when the visitor prefers reduced motion.

### Events

Show selected events in a spotlight, then confirmed upcoming and recent events.
Feature placement is independent of whether an event is upcoming or completed.
Link to `/events` for the full searchable archive.
Make the first card large. When nothing is featured or upcoming, that is the most recent event.
If nothing is scheduled, say so in one line below the events, with a link to Instagram.
Add a date and venue only after they are confirmed.
Give the photo most of the card; clamp archive descriptions to two lines.
Event pages share a title and status, essential details, a prominent photo
carousel, section navigation, and editable content sections. Workshops can show
learning outcomes, instructors, prerequisites, schedules, and resources without
competition sections. Completed events prioritize recaps and useful materials.
Problem statements use a compact index and a document reading pane, with a
statement selector on phones. Keep headings restrained and specifications in
plain tables. Event cards share one media ratio, one local page link, and aligned
actions; external event sites belong on the event page. The title link covers the
whole card, so each card has one link. On phones, smaller cards become rows with
the photo on the left. Show lifecycle notices
only when useful, such as a live, postponed, or cancelled event.
Each event page ends with up to three other events.
On wide screens the section links stay in view and mark the current section.
See [the event content guide](event-content.md).
Published events need at least one supplied poster, illustration, or photo.
Event headers, reading areas, and application forms use solid surfaces. Keep grid
decoration inside artwork rather than overlaying text or form fields.
Preserve confirmed archive dates, photos, descriptions, and results.
Hide absent descriptions.
Do not use a draft event description as a record of what happened.

### Departments and leads

Give all eight leads the same card layout.
Use four columns down to `701px` and two columns on phones.
On phones, show the three co-leads as a list with the portrait on the left.
Do not put leads in an automatic carousel.
Use line icons for departments and initials until portraits are available.
Keep each portrait beside its name in the reading order.
Show the domain and a short description below the name.

### Faculty coordinators

Place this section after Departments and leads, on its own light gray field.
Keep the cards plain: a square portrait, the name, the academic title, and the email.
The name links to the institute faculty profile.
Say the department once in the section introduction.
Keep two columns on every screen size.

### Gallery

Show community photos and brief captions.
Keep the gallery separate from event registration and event recaps.
Use one large photo beside four smaller photos on desktop and tablets.
Use one wide photo above a two-column grid on phones.
Do not number the captions.

### Questions, footer, and navigation

Link to the chapter's existing community channels.
Keep common questions in a separate section immediately before the footer.
Use answers that give clear next steps.
Confirm membership rules before adding them to the answers.
The footer uses the layout structure from `~/git/layr/landing/components/layout/footer.tsx`.
Keep the Google type and colors used by this site.
Place the join invitation above the club identity and grouped navigation links.
Use the existing Instagram channel for contact until a joining route is confirmed.
Give an answer a link when a page or channel covers the next step.
Make every control at least `40px` tall on phones.
Hide decorative drawings when the layout becomes one column and they push content down.
Keep HackMOL in the main navigation, after Events.
List earlier HackMOL editions in two columns, and show each organizing team three people to a row.
Leave out a missing HackMOL photo or team instead of showing an empty frame.
Use a mobile menu with a clear open and close control.
Close the menu when a visitor selects a link or presses Escape.
Use native disclosure controls for the common questions. Open one answer at a time.

## Validation

Run `npm run check` and `npm run build`.
Check the page on desktop and mobile screens.
Check heading order, keyboard focus, anchors, the mobile menu, and image slots.
Check that the page does not scroll horizontally.
Keep visible focus states and reduced-motion support.
