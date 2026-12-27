# Home-page content

Edit `lib/content/home.ts` for community content and `lib/content/events/` for events.
The page uses static content. It does not read events or leads from the database.

## Photos

1. Put the image in `public/images/`.
2. Use a short file name, such as `hackmol-2026.webp`.
3. Set the content item's `image` value to `/images/hackmol-2026.webp`.
4. Check the crop on desktop and mobile screens.

Use WebP files. Resize event and gallery photos so the long edge is at most
1920 pixels, and portraits so the long edge is at most 960 pixels. Save without
EXIF metadata, and keep original camera files outside the repo.
Use real club photos for events, portraits, and the gallery.
Keep important subjects near the center of the image.
The current frames use a center crop.

If `image` is absent, the frame shows a placeholder.
The frame keeps its shape when a photo is added.
For the hero, set `communityPhoto` to an image path.
If it is absent, the hero shows the flat SVG artwork.

Decorative illustrations live in `public/images/illustrations/`.
They are transparent WebP files used by the events page, the questions
section, the alumni hero, and the 404 page.
Keep the same file names when you replace one.

## Events

Events now live in `lib/content/events/`, with one file per event.
See [the event content guide](event-content.md) for the schema, carousel, editable
sections, workshop example, registration settings, and publication checks.

Set `homepage.featured: true` to put an event in the homepage spotlight, including
a completed event. Optional `featuredUntil` expires the placement. Event status
controls upcoming and completed lists independently of featuring. The homepage
shows up to three upcoming and three recent unfeatured events. When nothing is
featured, the first group on the page starts with one extra, large card.
`/events` lists all published events with search and type filters.

Active events appear before completed recaps, including announcements without dates.
Each card always links to its local event page. A dedicated external event site
is linked from that event page. Dates, descriptions, photos, problem statements,
and winners are maintained once in the event file and reused across pages.
Do not invent missing historical dates, venues, resources, or results.

Orientation 2026 uses five chapter-supplied photos in
`public/images/events/orientation-2026/`. The closer audience photo is the card
cover and first carousel slide, followed by the presentation, on-stage moment,
wider lecture-theatre view, and group photo. Web copies are resized to 1920 × 1440
and saved as WebP without EXIF metadata; retain the original files outside the repo.

MiniMol uses its existing project-demonstration photo as the card cover, with
all three real photos retained in its gallery. MiniMol and Inductions
2026 appear in Recent events; no event is in the spotlight. The old MiniMol and Orientation
illustration covers have been removed.

## Faculty coordinators

Edit `facultyCoordinators` in `lib/content/home.ts`.
The current names, titles, emails, and profile links come from the
[CSE faculty directory](https://departments.nitj.ac.in/dept/cse/Faculty).
The directory lists Dr. Gopendra Vikram Singh as "Dr Gopendra". His publications on that profile use the full name.

The section states the department once. Each card shows the name, academic title, and email.
The name links to the person's faculty profile.
Store portraits in `public/images/faculty/` as square WebP files.
Do not add a phone number, home address, or date of birth from the directory.

## Departments and leads

The current list comes from the project owner's role table.

| Department              | Lead          |
| ----------------------- | ------------- |
| Web Development         | Anup          |
| Creatives               | Vanshish      |
| Mobile Development      | Rishi         |
| UI                      | Kaushik       |
| Women in Tech           | Rydham        |
| AI                      | Kartik Sirohi |
| Competitive Programming | Kavish        |
| DevSecOps               | Sushobhit     |

Update `lead`, `initials`, and `image` when the roster changes.
Store portraits in `public/images/leads/` as 800 × 640 WebP files.
Crop to the head and shoulders, with the face about 40% from the top.
Add a lead's profiles to `links` with the `linkedin`, `instagram`, and `website` keys.
The card always shows LinkedIn and Instagram; an unset link shows a gray placeholder.
The portfolio icon appears only when `website` is set.
The current links come from the leads' form responses. Kartik's links were supplied separately.
Kartik's current portrait is `public/images/leads/kartik-sirohi.webp`, supplied by the chapter.
Use a lead's optional `imagePosition` to keep their face within the card crop.
Prachi's supplied portrait is `public/images/leads/prachi-goyal.webp`; chapter
co-lead cards also support `imagePosition` for responsive face framing.
Use the profile URL, not a bare username, and drop tracking parameters.
Leave a portfolio unset when the response is not a real address, such as "soon".
Use the confirmed spelling of each name.
The `icon` field uses an icon from the existing `lucide-react` package.
Keep all leads visible in the grid.

## Alumni

Edit `alumni` in `lib/content/alumni.ts`.
The alumni page groups people by `batch`, the graduation year, with the newest batch first.
A new batch gets its own section when you add its first person.
Store portraits in `public/images/alumni/<batch>/`.
The page opens with the chapter story from the 2019 DSC NITJ site, then lists
past chapter leads, co-leads, domain leads, the founding DSC core team and
committee, the 2020–22 Class of 2023 DSC team, the 2021–22 Class of 2024
welcome teams, the 2023–24 and 2024–25 domain core teams from the chapter's
team posts, and other past core members whose role and graduating batch are
confirmed.
Current leads stay on the home page until their term ends.
Add a person only when a public chapter post, club page, or the person's own
profile confirms the role and graduating batch. Use a LinkedIn profile photo
when the chapter has not supplied a portrait. Class of 2020 portraits use the
LinkedIn profile photos. An earlier HackMOL portrait, a photo from the 2019
DSC team page, or a chapter team slide may be reused.
Alumni card photos use a 4:3 frame. Crop a team slide to 4:3 around the person's
face, and leave out the name and role printed on the slide.

| Field        | Content                                                      |
| ------------ | ------------------------------------------------------------ |
| `department` | Department `id` from `departments`; sets the icon and color  |
| `role`       | Role shown on the card; defaults to the department title     |
| `session`    | Session the role was held, such as `2024–25`                 |
| `nowAt`      | Current company or program name, used in search; optional    |
| `current`    | Current employer: `companyId` from `companies.ts`, plus optional `title` |
| `previous`   | Previous employers as `{ companyId, title? }` entries        |
| `employmentSource` | Page used to verify employment, usually the LinkedIn profile |
| `links`      | Same `linkedin`, `instagram`, and `website` keys as leads    |

Add employment only when a LinkedIn profile, official placement page, or the
person's own public profile confirms it. Keep the source URL in `employmentSource`.
If a current employer cannot be verified, leave `nowAt` and `current` unset.
Edit employer records in `lib/content/companies.ts`. Store logos in
`public/images/companies/` and set `logo` on the company. Use the LinkedIn
company logo when that page has one. If LinkedIn has no company logo, use a
mark from the official site, app listing, or another public page for that
employer. Save each logo as WebP, at most 96px on its longest side; the page
serves these files as they are. Each alumni card shows the current and previous
company logos. Select the logos to list the company names and roles.
A card without a role or department shows "Role coming soon".
Entries with `pending: true` are placeholder cards; search skips them.
Replace a placeholder with the person's details and remove `pending`.
The search box matches names, roles, departments, companies, and batch years.
The company filter lists the ten employers with the most alumni, six on phones,
and shows people who work there now or worked there before. Search covers every
other company.
The year links at the top jump to each class, and follow the current search.
When current leads graduate, add them to `alumni` with their batch and department.

## HackMOL

Edit `hackmolEditions` in `lib/content/hackmol.ts`.
The HackMOL page lists editions with the newest first.
Listing cards use the Devfolio cover, shown at the 16:9 Devfolio cover size.
An edition without a cover shows its number instead.
Each card links to its edition page. The website and Devfolio links are on that page.
Earlier editions use two columns. On phones they stack in one column.
Each edition has a detail page at `/hackmol/<slug>`, such as `/hackmol/7`.
The page leaves out the photos or the team when an edition has none.
The team grid shows three people in a row, with X, LinkedIn, and portfolio icons when those links are known.

| Field | Content |
| --- | --- |
| `slug` | URL segment at `/hackmol/<slug>` |
| `date` | Readable date, such as `28–29 March 2026`. Omit it when only the year is known |
| `theme` | Edition theme or tagline from the official site |
| `place` | Venue or `Online` |
| `cover` | Devfolio cover for that edition |
| `group` | Group photo from the edition, when one is in the public archive |
| `website` | Official edition website, when the address still opens |
| `devfolio` | Devfolio page for that edition |
| `eventHref` | Local event recap, such as `/events/hackmol` |
| `team` | Organizers with a name, a role when known, a portrait when one exists, and X, LinkedIn, or portfolio links when those profiles are public |

Store new photos in `public/images/hackmol/<edition>/`.
Use the Devfolio cover on the listing page and a real group photo on the edition page when they exist.
Use an official team portrait when the edition site published one.
Add an X, LinkedIn, or portfolio link only after it is found on the edition site or the person's own public profile.
Do not invent missing dates, themes, photos, links, or team names.
`hackmolHeroPhoto` is the photo beside the main heading.
When you add an edition, update "Seven editions." in `components/hackmol/hackmol-archive.tsx` and `app/hackmol/opengraph-image.tsx`.
HackMOL 7.0 also has an event page at `/events/hackmol`.

## Gallery

Add items to `galleryMoments`.
Each item needs a unique `id` and an `alt` that says what the photo shows.
Add a short `caption` only when it tells visitors something more.
Set `image` when its photo is ready.
The first item uses the large frame. The other four use the smaller frames.
On phones, the first item is full width and the others use two columns.
Keep five selected items on the home page.
The current captions name photo categories. Replace them when real photos are available.
Use captions that describe the actual photo.

## Common questions

Edit `commonQuestions` to update the questions and answers.
Use a short question and a clear answer.
Set the optional `link` to the page or channel that covers the next step.
The current answers give next steps for joining, eligibility, departments, events, and projects.
Membership rules still require confirmation from the club.
Do not promise eligibility, fees, or recruitment dates without confirmation.

## Community links

Update `socialLinks` when the club confirms a new channel URL.
The events, questions, and footer use these channels.
The hero and navigation link to the joining invitation in the footer.
Check each destination before you publish the change.

## Check a content change

Run `npm run check` and `npm run build`.
Open `http://localhost:3000` with `npm run dev`.
Check text wrapping, image crops, and links at desktop and phone widths.
