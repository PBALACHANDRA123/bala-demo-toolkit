# Chennai route explorer

[Open the map](https://pbalachandra123.github.io/chennai/). Click two locations, then choose **Calculate route**. For a local preview run `python -m http.server 8000 --bind 127.0.0.1` in this folder.

The default route is a [saved OSRM response](https://router.project-osrm.org/route/v1/driving/80.2707,13.0827;80.2824,13.0604?overview=full&geometries=geojson&alternatives=true) using [OpenStreetMap data](https://www.openstreetmap.org/copyright). Leaflet loads the public map tiles. Custom routes send the selected coordinates to the public OSRM demo service. Use sample locations, respect service limits, and use dedicated infrastructure before scaling. There is no live congestion feed. The Python simulator separately demonstrates Dijkstra on user-supplied weighted edges.

GPS is opt-in. Selecting it recenters the external tile map. Calculate sends both coordinates to OSRM, which may return multiple alternatives. Choose a route button to switch geometry. To recalculate, tap two new points. No continuous tracking or live traffic.
