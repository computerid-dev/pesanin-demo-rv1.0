// Leaflet Map with ArcGIS Street Tiles + Automatic SVG Denah Fallback
(function(global) {
  function renderSvgFallback(container, opts) {
    const oLat = opts.outletLat ?? -6.7185;
    const oLng = opts.outletLng ?? 108.5506;
    const uLat = opts.lat ?? -6.7145;
    const uLng = opts.lng ?? 108.5525;
    const progress = opts.driverProgress ?? 0; // 0..1

    const sx = 65, sy = 140;
    const ux = 255, uy = 60;
    const dx = sx + (ux - sx) * progress;
    const dy = sy + (uy - sy) * progress;

    container.innerHTML = `
      <div class="relative w-full h-full bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 select-none">
        <svg viewBox="0 0 320 200" class="w-full h-full">
          <defs>
            <pattern id="grid_map" width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#CBD5E1" stroke-opacity="0.45" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="320" height="200" fill="url(#grid_map)"/>
          <path d="M0 110 Q110 95 160 120 T320 90" stroke="#94A3B8" stroke-width="8" fill="none" stroke-opacity="0.35"/>
          <path d="M120 0 Q140 100 110 200" stroke="#94A3B8" stroke-width="6" fill="none" stroke-opacity="0.35"/>
          ${opts.mode === 'route' ? `
            <path d="M${sx} ${sy} Q160 70 ${ux} ${uy}" stroke="#FF5A1F" stroke-width="3.5" stroke-dasharray="6 4" fill="none"/>
            <circle cx="${sx}" cy="${sy}" r="8" fill="#FF5A1F"/><text x="${sx}" y="${sy + 20}" text-anchor="middle" font-size="9" font-weight="700" fill="#EA580C">Resto</text>
            <circle cx="${ux}" cy="${uy}" r="8" fill="#10B981"/><text x="${ux}" y="${uy - 12}" text-anchor="middle" font-size="9" font-weight="700" fill="#059669">Tujuan</text>
            ${progress > 0 && progress < 1 ? `
              <g transform="translate(${dx - 11},${dy - 11})">
                <circle cx="11" cy="11" r="11" fill="#0EA5E9" stroke="#FFF" stroke-width="2"/>
                <text x="11" y="14" text-anchor="middle" font-size="10" fill="#FFF">🛵</text>
              </g>
            ` : ''}
          ` : `
            <circle cx="160" cy="100" r="10" fill="#FF5A1F" stroke="#FFF" stroke-width="2.5"/>
            <text x="160" y="122" text-anchor="middle" font-size="10" font-weight="700" fill="#EA580C">Pin Lokasi (${uLat.toFixed(4)}, ${uLng.toFixed(4)})</text>
          `}
        </svg>
        <div class="absolute bottom-2 left-2 bg-white/90 dark:bg-slate-900/90 text-[10px] px-2 py-0.5 rounded-md text-slate-600 dark:text-slate-300 shadow">
          Denah SVG (Mode Fallback)
        </div>
      </div>
    `;
  }

  function mountMap(containerId, opts) {
    const el = document.getElementById(containerId);
    if (!el) return null;

    if (typeof global.L === 'undefined') {
      renderSvgFallback(el, opts);
      return { updateDriver: () => {}, destroy: () => {} };
    }

    try {
      const lat = opts.lat ?? -6.7145;
      const lng = opts.lng ?? 108.5525;
      const map = global.L.map(el, { zoomControl: true, attributionControl: false }).setView([lat, lng], opts.zoom || 14);

      const tileLayer = global.L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 18 }
      );
      let tileErrors = 0;
      tileLayer.on('tileerror', () => {
        tileErrors++;
        if (tileErrors >= 4) {
          try { map.remove(); } catch (e) {}
          renderSvgFallback(el, opts);
        }
      });
      tileLayer.addTo(map);

      if (opts.mode === 'picker') {
        const marker = global.L.marker([lat, lng], { draggable: true }).addTo(map);
        marker.on('dragend', () => {
          const p = marker.getLatLng();
          if (opts.onPick) opts.onPick(+p.lat.toFixed(5), +p.lng.toFixed(5));
        });
        map.on('click', (e) => {
          marker.setLatLng(e.latlng);
          if (opts.onPick) opts.onPick(+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5));
        });
        setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, 120);
        return {
          setCenter(nLat, nLng) {
            map.setView([nLat, nLng], 15);
            marker.setLatLng([nLat, nLng]);
          },
          destroy() { try { map.remove(); } catch (e) {} }
        };
      }

      if (opts.mode === 'route') {
        const oLat = opts.outletLat ?? -6.7185;
        const oLng = opts.outletLng ?? 108.5506;
        const uLat = opts.lat ?? -6.7145;
        const uLng = opts.lng ?? 108.5525;

        const restoIcon = global.L.divIcon({
          className: '',
          html: '<div style="background:#FF5A1F;color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:999px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;">Resto</div>'
        });
        const userIcon = global.L.divIcon({
          className: '',
          html: '<div style="background:#10B981;color:#fff;font-size:11px;font-weight:700;padding:3px 7px;border-radius:999px;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;">Tujuan</div>'
        });
        const drvIcon = global.L.divIcon({
          className: '',
          html: '<div style="background:#0EA5E9;color:#fff;font-size:14px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:999px;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);">🛵</div>'
        });

        global.L.marker([oLat, oLng], { icon: restoIcon }).addTo(map);
        global.L.marker([uLat, uLng], { icon: userIcon }).addTo(map);
        global.L.polyline([[oLat, oLng], [uLat, uLng]], { color: '#FF5A1F', weight: 4, dashArray: '6 6' }).addTo(map);

        const p = opts.driverProgress || 0;
        const dLat = oLat + (uLat - oLat) * p;
        const dLng = oLng + (uLng - oLng) * p;
        const drvMarker = global.L.marker([dLat, dLng], { icon: drvIcon }).addTo(map);
        if (p <= 0 || p >= 1) drvMarker.setOpacity(0);

        const bounds = global.L.latLngBounds([[oLat, oLng], [uLat, uLng]]);
        map.fitBounds(bounds, { padding: [30, 30] });
        setTimeout(() => { try { map.invalidateSize(); } catch (e) {} }, 120);

        return {
          updateDriver(progress) {
            const cLat = oLat + (uLat - oLat) * progress;
            const cLng = oLng + (uLng - oLng) * progress;
            drvMarker.setLatLng([cLat, cLng]);
            drvMarker.setOpacity(progress > 0 && progress < 1 ? 1 : 0);
          },
          destroy() { try { map.remove(); } catch (e) {} }
        };
      }
    } catch (err) {
      renderSvgFallback(el, opts);
    }
    return { updateDriver: () => {}, destroy: () => {} };
  }

  global.PesaninMap = { mountMap, renderSvgFallback };
})(window);
