# Ward 9–13 Interactive Capital Spending Maps

## Included pages

- `index.html`: combined dashboard with filters
- `historical-total.html`: approved historical capital cash flow, 2019–2024
- `projected-total.html`: approved future cash-flow plan, 2025–2033
- `historical-community.html`: parks, community and recreation facilities, libraries, child care, and cultural or heritage assets
- `per-capita.html`: historical funding per 2021 Census resident

## How to publish

Upload the entire folder to any static web host while preserving the folder structure. GitHub Pages, Netlify, Cloudflare Pages, or your own website hosting will work. The pages use Leaflet, OpenStreetMap tiles, and the City of Toronto's current ward polygon service.

Opening the files directly from your computer may work, but publishing them through an HTTPS website is recommended because browsers can restrict online data requests from local files.

## Wix embedding

Wix normally cannot execute a folder of custom files directly inside a standard HTML embed. Host this folder externally, then add an Embed Code element in Wix using an iframe:

```html
<iframe
  src="https://YOUR-HOST/index.html"
  width="100%"
  height="760"
  style="border:0"
  loading="lazy"
  title="Toronto ward capital spending map">
</iframe>
```

For an individual map, replace `index.html` with the desired page name.

## Editorial definitions

Historical means approved ward-assigned current-year capital cash flow from 2019 through 2024. It is not necessarily the same as audited actual expenditure.

Projected means approved future cash flow in the 2024–2033 capital plan, restricted here to 2025–2033. It is not money already spent.

Community-based funding combines:

- Parks, Ravines & Natural Areas
- Community & Recreation Facilities
- Libraries
- Child Care
- Culture, Heritage & Major Venues

This definition is editable in `assets/data.js` and in the source build script.

## Data and geographic sources

The capital figures are embedded from the supplied City of Toronto capital-budget exports. Ward polygons are requested live from the City of Toronto ArcGIS FeatureServer. The basemap is provided by OpenStreetMap contributors.

## Customization

Change text and typography in the HTML pages and `assets/styles.css`. Change popup logic, categories, number formatting, and map behaviour in `assets/map.js`.
