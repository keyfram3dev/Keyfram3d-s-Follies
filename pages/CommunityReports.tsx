import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ICEReport } from '../types';

declare const L: any;

const CITY_HUBS = [
  { name: 'San Francisco', lat: 37.7749, lng: -122.4194 },
  { name: 'Los Angeles', lat: 34.0522, lng: -118.2437 },
  { name: 'Oakland', lat: 37.8044, lng: -122.2712 },
  { name: 'New York', lat: 40.7128, lng: -74.0060 },
  { name: 'Chicago', lat: 41.8781, lng: -87.6298 },
  { name: 'Houston', lat: 29.7604, lng: -95.3698 },
  { name: 'San Diego', lat: 32.7157, lng: -117.1611 },
  { name: 'Seattle', lat: 47.6062, lng: -122.3321 },
  { name: 'Miami', lat: 25.7617, lng: -80.1918 },
  { name: 'Philadelphia', lat: 39.9526, lng: -75.1652 },
  { name: 'Boston', lat: 42.3601, lng: -71.0589 },
  { name: 'Phoenix', lat: 33.4484, lng: -112.0740 }
];

const STORAGE_KEY = 'safeneighbor_reports_v1';
const PENDING_KEY = 'safeneighbor_pending_reports_v1';

type SortOption = 'newest' | 'oldest' | 'nearest' | 'farthest';

const CommunityReports: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Partial<ICEReport> | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingReports, setPendingReports] = useState<Partial<ICEReport>[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [userCoords, setUserCoords] = useState<{lat: number, lng: number} | null>(null);
  const [activeHubId, setActiveHubId] = useState<string | null>(null);
  
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const reportMarkersRef = useRef<any[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Carousel State
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftPos, setScrollLeftPos] = useState(0);
  const [dragMoved, setDragMoved] = useState(false);
  
  const [formData, setFormData] = useState({
    location: '',
    lat: 37.7749, // Default to SF
    lng: -122.4194,
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
    description: '',
    agents: '',
    vehicles: ''
  });

  const [reports, setReports] = useState<Partial<ICEReport>[]>([
    {
      id: '1',
      timestamp: '2023-10-24 14:30',
      location: 'Mission District, SF',
      lat: 37.7522,
      lng: -122.4183,
      description: '3 agents observed speaking with street vendors. White DHS van parked nearby.',
      agents: 3,
      vehicles: 1,
      verified: true
    },
    {
      id: '2',
      timestamp: '2023-10-24 09:15',
      location: 'East LA (Whittier Blvd)',
      lat: 34.0200,
      lng: -118.2000,
      description: 'Unmarked black SUV stopped near apartment complex. Potential surveillance.',
      agents: 2,
      vehicles: 1,
      verified: false
    }
  ]);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 3958.8;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const dynamicHubs = useMemo(() => {
    if (userCoords) {
      const nearbyVerified = reports.filter(r => {
        if (!r.verified || !r.lat || !r.lng) return false;
        const dist = calculateDistance(userCoords.lat, userCoords.lng, r.lat, r.lng);
        return dist <= 50;
      });

      if (nearbyVerified.length > 0) {
        return nearbyVerified.map(r => ({
          name: r.location || 'Reported Incident',
          lat: r.lat as number,
          lng: r.lng as number,
          type: 'verified'
        })).slice(0, 6);
      }
    }

    if (userCoords) {
      const nearbyCities = CITY_HUBS.filter(hub => {
        const dist = calculateDistance(userCoords.lat, userCoords.lng, hub.lat, hub.lng);
        return dist <= 50;
      });

      if (nearbyCities.length > 0) {
        return nearbyCities.map(c => ({ ...c, type: 'city' }));
      }
    }

    return [
      { name: 'Mission District', lat: 37.7522, lng: -122.4183, type: 'default' },
      { name: 'MacArthur Park', lat: 34.0597, lng: -118.2793, type: 'default' },
      { name: 'Fruitvale', lat: 37.7748, lng: -122.2241, type: 'default' },
      { name: 'Jackson Heights', lat: 40.7557, lng: -73.8831, type: 'default' }
    ];
  }, [userCoords, reports]);

  const sortedReports = useMemo(() => {
    const combined = [...pendingReports, ...reports];
    return combined.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime();
      if (sortBy === 'oldest') return new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime();
      if (userCoords && (sortBy === 'nearest' || sortBy === 'farthest')) {
        const distA = calculateDistance(userCoords.lat, userCoords.lng, a.lat || 0, a.lng || 0);
        const distB = calculateDistance(userCoords.lat, userCoords.lng, b.lat || 0, b.lng || 0);
        return sortBy === 'nearest' ? distA - distB : distB - distA;
      }
      return 0;
    });
  }, [reports, pendingReports, sortBy, userCoords]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (isOnline && pendingReports.length > 0) {
      setReports(prev => [...pendingReports, ...prev]);
      setPendingReports([]);
      localStorage.removeItem(PENDING_KEY);
    }
  }, [isOnline, pendingReports]);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setReports(parsed);
      } catch (e) { console.error(e); }
    }
    const pending = localStorage.getItem(PENDING_KEY);
    if (pending) {
      try {
        const parsed = JSON.parse(pending);
        if (Array.isArray(parsed)) setPendingReports(parsed);
      } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    if (pendingReports.length > 0) {
      localStorage.setItem(PENDING_KEY, JSON.stringify(pendingReports));
    }
  }, [pendingReports]);

  useEffect(() => {
    if (mapRef.current) return;
    const initMap = () => {
      const mapContainer = document.getElementById('report-map');
      if (!mapContainer) return;
      const mapInstance = L.map('report-map', { zoomControl: false }).setView([formData.lat, formData.lng], 11);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstance);

      const selectionMarker = L.marker([formData.lat, formData.lng], {
        draggable: true,
        icon: L.divIcon({
          className: 'custom-selection-cursor',
          html: "<div style='background-color:#ef4444; width:30px; height:30px; border-radius:50%; border:5px solid white; box-shadow:0 0 20px rgba(239,68,68,0.7); display:flex; align-items:center; justify-content:center; color:white; font-size:16px; font-weight:bold;'>+</div>",
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        })
      }).addTo(mapInstance);

      selectionMarker.on('dragend', () => {
        const pos = selectionMarker.getLatLng();
        setFormData(prev => ({ ...prev, lat: pos.lat, lng: pos.lng, location: `Pinned Location` }));
        setActiveHubId(null);
        selectionMarker.setIcon(L.divIcon({
          className: 'custom-selection-cursor',
          html: "<div style='background-color:#ef4444; width:30px; height:30px; border-radius:50%; border:5px solid white; box-shadow:0 0 20px rgba(239,68,68,0.7); display:flex; align-items:center; justify-content:center; color:white; font-size:16px; font-weight:bold;'>+</div>",
          iconSize: [30, 30],
          iconAnchor: [15, 15]
        }));
      });

      mapInstance.on('click', (e: any) => {
        const { lat, lng } = e.latlng;
        selectionMarker.setLatLng([lat, lng]);
        setFormData(prev => ({ ...prev, lat, lng, location: `Pinned Location` }));
        setActiveHubId(null);
      });

      mapRef.current = mapInstance;
      markerRef.current = selectionMarker;
      setMapLoaded(true);

      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition((position) => {
          const { latitude, longitude } = position.coords;
          setUserCoords({ lat: latitude, lng: longitude });
          mapInstance.setView([latitude, longitude], 11);
          selectionMarker.setLatLng([latitude, longitude]);
        }, (err) => { console.debug(err); });
      }
    };
    const tid = setTimeout(initMap, 100);
    return () => {
      clearTimeout(tid);
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
  }, []);

  useEffect(() => {
    if (mapLoaded && mapRef.current) {
      reportMarkersRef.current.forEach(m => mapRef.current.removeLayer(m));
      reportMarkersRef.current = [];
      const allReports = [...pendingReports, ...reports];
      allReports.forEach(report => {
        if (report.lat && report.lng) {
          const isPending = pendingReports.some(pr => pr.id === report.id);
          let bgColor = '#334155';
          let borderColor = '#94a3b8';
          let iconContent = '📍';
          if (isPending) { bgColor = '#d97706'; borderColor = '#fbbf24'; iconContent = '🕒'; }
          else if (report.verified) { bgColor = '#991b1b'; borderColor = '#ef4444'; iconContent = '🛡️'; }
          const m = L.marker([report.lat, report.lng], {
            icon: L.divIcon({
              className: 'custom-report-marker',
              html: `<div class="relative flex items-center justify-center">${isPending ? '<div class="absolute -inset-1.5 bg-amber-500 rounded-full animate-ping opacity-25"></div>' : ''}<div style=\'background-color:${bgColor}; width:26px; height:26px; border-radius:50%; border:2px solid ${borderColor}; box-shadow:0 3px 10px rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; font-size: 11px;\'>${iconContent}</div></div>`,
              iconSize: [26, 26],
              iconAnchor: [13, 13]
            })
          }).addTo(mapRef.current);
          m.on('click', () => {
            setSelectedReport(report);
            mapRef.current.flyTo([report.lat, report.lng], 15, { duration: 1.5 });
          });
          reportMarkersRef.current.push(m);
        }
      });
    }
  }, [reports, pendingReports, mapLoaded]);

  const handleHubSelect = (hub: {lat: number, lng: number, name: string}) => {
    if (mapRef.current && markerRef.current) {
      setActiveHubId(hub.name);
      markerRef.current.setIcon(L.divIcon({
        className: 'custom-selection-cursor',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="marker-pulse-active absolute w-[50px] h-[50px] rounded-full bg-red-500/20 border border-red-500/50"></div>
            <div style='background-color:#ef4444; width:30px; height:30px; border-radius:50%; border:5px solid white; box-shadow:0 0 20px rgba(239,68,68,0.7); display:flex; align-items:center; justify-content:center; color:white; font-size:16px; font-weight:bold; position: relative; z-index: 10;'>+</div>
          </div>
        `,
        iconSize: [50, 50],
        iconAnchor: [25, 25]
      }));
      markerRef.current.setLatLng([hub.lat, hub.lng]);
      mapRef.current.flyTo([hub.lat, hub.lng], 13, { 
        duration: 1.8, 
        easeLinearity: 0.1, 
        animate: true 
      });
      setFormData(prev => ({ ...prev, lat: hub.lat, lng: hub.lng, location: hub.name }));
    }
  };

  const handleUseCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords({ lat: latitude, lng: longitude });
        setFormData(prev => ({ ...prev, lat: latitude, lng: longitude, location: 'Your Location' }));
        if (mapRef.current && markerRef.current) {
          mapRef.current.flyTo([latitude, longitude], 12, { duration: 1.5 });
          markerRef.current.setLatLng([latitude, longitude]);
        }
      }, (error) => { alert("Location required for this feature."); });
    }
  };

  const handleFeedItemClick = (report: Partial<ICEReport>) => {
    if (mapRef.current && report.lat && report.lng) {
      mapRef.current.flyTo([report.lat, report.lng], 16, { duration: 2.0 });
    }
  };

  const handleToggleVerify = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setReports(prev => prev.map(r => r.id === id ? { ...r, verified: !r.verified } : r));
    if (selectedReport?.id === id) {
      setSelectedReport(prev => prev ? { ...prev, verified: !prev.verified } : null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newReport: Partial<ICEReport> = {
      id: Date.now().toString(),
      timestamp: `${formData.date} ${formData.time}`,
      location: formData.location || `Area: ${formData.lat.toFixed(2)}, ${formData.lng.toFixed(2)}`,
      lat: formData.lat,
      lng: formData.lng,
      description: formData.description,
      agents: parseInt(formData.agents) || 0,
      vehicles: parseInt(formData.vehicles) || 0,
      verified: false
    };
    if (isOnline) setReports([newReport, ...reports]);
    else setPendingReports([newReport, ...pendingReports]);
    setSubmitted(true);
    if (mapRef.current) mapRef.current.flyTo([formData.lat, formData.lng], 11, { duration: 1.5 });
    setFormData(prev => ({ ...prev, description: '', agents: '', vehicles: '' }));
  };

  // Dragging Handlers
  const onMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    setDragMoved(false);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeftPos(scrollRef.current.scrollLeft);
  };

  const onMouseLeave = () => { setIsDragging(false); };
  const onMouseUp = () => { setIsDragging(false); };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    if (Math.abs(walk) > 5) setDragMoved(true);
    scrollRef.current.scrollLeft = scrollLeftPos - walk;
  };

  // Wheel Scroll Handler for the Carousel
  const onWheel = (e: React.WheelEvent) => {
    if (scrollRef.current) {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        scrollRef.current.scrollLeft += e.deltaY;
      } else {
        scrollRef.current.scrollLeft += e.deltaX;
      }
    }
  };

  const handleFilterClick = (option: SortOption) => {
    if (dragMoved) return;
    setSortBy(option);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="text-center relative pt-4">
        <h2 className="text-4xl font-black text-slate-100 mb-2 tracking-tight">Community Reporting</h2>
        <p className="text-slate-400 max-w-lg mx-auto font-medium leading-relaxed">Anonymously report ICE activity or suspicious behavior to alert your neighbors.</p>
        <div className="flex justify-center mt-6">
          <div className={`flex items-center gap-2.5 px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-widest border shadow-lg transition-all ${isOnline ? 'bg-green-900/30 text-green-400 border-green-800/60' : 'bg-amber-900/30 text-amber-400 border-amber-800/60'}`}>
            <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-500 shadow-[0_0_12px_#22c55e]' : 'bg-amber-500 shadow-[0_0_12px_#f59e0b]'}`}></span>
            {isOnline ? 'Systems Online' : 'Offline - Queuing Reports'}
          </div>
        </div>
      </section>

      <div className="bg-slate-900 p-1 rounded-[2rem] border border-slate-800 shadow-2xl overflow-hidden relative">
        <div className="p-4 flex justify-between items-center bg-slate-950/60 border-b border-slate-800/50 backdrop-blur-md">
          <div className="flex flex-col">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Neighborhood Activity Map</p>
            {userCoords && <p className="text-[9px] font-black text-blue-500 uppercase tracking-tighter">Localized Monitoring Active</p>}
          </div>
          <button 
            type="button"
            onClick={handleUseCurrentLocation}
            className="text-[10px] font-black text-red-400 hover:text-red-300 flex items-center gap-1.5 bg-red-950/40 px-3 py-1.5 rounded-lg border border-red-900/30 transition-all hover:scale-105 focus:outline-none focus:ring-4 focus:ring-red-500/50"
          >
            <span aria-hidden="true">📍</span> USE MY LOCATION
          </button>
        </div>
        
        <div id="report-map" className="h-72 md:h-96 w-full z-0"></div>

        <div className="p-5 bg-slate-950/40 flex flex-wrap gap-2.5">
           <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest w-full mb-1">
             {userCoords ? 'Nearby Centers (within 50mi):' : 'Popular Hotspots:'}
           </span>
           {dynamicHubs.map(hub => (
             <button
               key={hub.name}
               type="button"
               onClick={() => handleHubSelect(hub)}
               className={`text-[10px] border px-3.5 py-1.5 rounded-full transition-all font-black uppercase tracking-tighter hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-red-500/50 ${
                 activeHubId === hub.name
                  ? 'bg-red-600 border-red-400 text-white scale-105 shadow-[0_0_15px_rgba(239,68,68,0.5)]'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
               }`}
             >
               {hub.name}
             </button>
           ))}
        </div>
      </div>

      <div className="relative">
        {submitted ? (
          <div className="bg-green-900/20 border-2 border-green-800/60 p-10 rounded-[2.5rem] text-center shadow-2xl animate-in zoom-in-95">
            <div className="text-6xl mb-6" aria-hidden="true">🛡️</div>
            <h3 className="text-3xl font-black text-green-400 mb-3 tracking-tight">{isOnline ? 'Report Transmitted' : 'Sync Queued'}</h3>
            <p className="text-slate-300 mb-8 font-medium leading-relaxed max-w-md mx-auto">{isOnline ? 'Your report is now live.' : 'Report will sync once you regain signal.'}</p>
            <button onClick={() => setSubmitted(false)} className="bg-green-600 text-white px-10 py-4 rounded-2xl font-black text-lg hover:bg-green-500 transition-all uppercase tracking-wide">Log New Incident</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-slate-900 p-8 md:p-10 rounded-[2.5rem] border border-slate-800 shadow-2xl space-y-8 overflow-hidden">
            <h3 className="text-2xl font-black text-white uppercase tracking-tight border-b border-slate-800 pb-4">Incident Report Form</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Event Date</label>
                <input type="date" required className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-white focus:border-red-600 outline-none transition-all" value={formData.date} onChange={(e) => setFormData({...formData, date: e.target.value})} />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Time Noted</label>
                <input type="time" required className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-white focus:border-red-600 outline-none transition-all" value={formData.time} onChange={(e) => setFormData({...formData, time: e.target.value})} />
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Observations</label>
              <textarea required rows={4} placeholder="Describe the activity..." className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-white focus:border-red-600 outline-none resize-none transition-all" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3 text-center">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Agents</label>
                <input type="number" placeholder="0" className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-white focus:border-red-600 outline-none font-black text-xl text-center" value={formData.agents} onChange={(e) => setFormData({...formData, agents: e.target.value})} />
              </div>
              <div className="space-y-3 text-center">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Vehicles</label>
                <input type="number" placeholder="0" className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-4 text-white focus:border-red-600 outline-none font-black text-xl text-center" value={formData.vehicles} onChange={(e) => setFormData({...formData, vehicles: e.target.value})} />
              </div>
            </div>
            <button type="submit" className={`w-full ${isOnline ? 'bg-red-700' : 'bg-amber-700'} text-white py-6 rounded-3xl font-black text-2xl shadow-2xl hover:brightness-110 focus:outline-none transition-all uppercase tracking-widest`}>{isOnline ? 'TRANSMIT REPORT ANONYMOUSLY' : 'SECURE OFFLINE SYNC'}</button>
          </form>
        )}
      </div>

      {/* Activity Feed Section */}
      <div className="space-y-8 pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-visible relative">
          <h3 className="text-2xl font-black text-slate-100 flex items-center gap-3 uppercase tracking-tight shrink-0">
            <span className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]" aria-hidden="true">🕒</span> Local Activity Feed
          </h3>
          
          <div className="flex-1 flex items-center bg-slate-900/60 rounded-2xl border border-slate-800 relative overflow-hidden h-[60px] shadow-lg">
            <div className="shrink-0 h-full flex items-center bg-[#0d1526] pr-4 border-r border-slate-800/80 z-20 py-2.5 relative shadow-[10px_0_15px_rgba(0,0,0,0.5)]">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-4 whitespace-nowrap">Filter:</span>
              <div className="absolute top-0 right-[-10px] w-4 h-full bg-gradient-to-r from-[#0d1526] to-transparent pointer-events-none"></div>
            </div>
            
            <div 
              ref={scrollRef}
              onMouseDown={onMouseDown}
              onMouseLeave={onMouseLeave}
              onMouseUp={onMouseUp}
              onMouseMove={onMouseMove}
              onWheel={onWheel}
              className={`flex-1 h-full overflow-x-auto no-scrollbar flex items-center px-4 select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'} z-10`}
              style={{ scrollBehavior: isDragging ? 'auto' : 'smooth' }}
            >
              <div className="flex gap-2 items-center">
                {(['newest', 'oldest', 'nearest', 'farthest'] as SortOption[]).map((option) => (
                  <button 
                    key={option} 
                    onClick={() => handleFilterClick(option)} 
                    disabled={(option === 'nearest' || option === 'farthest') && !userCoords} 
                    className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-red-500/50 ${sortBy === option ? 'bg-red-700 text-white border-red-500 shadow-lg shadow-red-900/20' : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-200 disabled:opacity-20'}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 gap-6">
          {sortedReports.map((report) => {
            const isPending = pendingReports.some(pr => pr.id === report.id);
            const distance = userCoords && report.lat && report.lng ? calculateDistance(userCoords.lat, userCoords.lng, report.lat, report.lng).toFixed(1) : null;
            return (
              <button 
                key={report.id} 
                onClick={() => handleFeedItemClick(report)} 
                className={`group relative flex flex-col p-8 rounded-[2rem] border transition-all duration-300 min-h-[260px] text-left shadow-2xl ${isPending ? 'bg-slate-900/40 border-dashed border-amber-800/40 border-2' : 'bg-slate-900/60 border-slate-800 hover:border-red-600/50'}`}
              >
                <div className="absolute right-6 top-6 flex flex-col items-end gap-2.5">
                  <span className="text-[10px] font-black text-slate-600 group-hover:text-red-500 transition-colors uppercase tracking-[0.1em]">Focus Map →</span>
                  {distance && <span className="bg-blue-950/40 px-2.5 py-1.5 rounded-lg text-[9px] font-black text-blue-400 border border-blue-900/30">{distance} miles away</span>}
                </div>
                <div className="pr-32 mb-5">
                  <h4 className="font-black text-white text-xl leading-tight mb-1.5">{report.location}</h4>
                  <div className="flex gap-3 items-center">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{report.timestamp}</p>
                    {isPending && <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest animate-pulse">Syncing...</span>}
                  </div>
                </div>
                <p className={`mb-4 leading-relaxed font-bold flex-grow text-sm ${isPending ? 'text-slate-500 italic' : 'text-slate-300'}`}>{report.description}</p>
                <div className="mt-auto pt-6 flex flex-col gap-5 border-t border-slate-800/40">
                  <div className="flex gap-4">
                    <div className="bg-slate-950/60 px-4 py-2 rounded-xl border border-slate-800 flex items-center gap-3 text-xs shadow-inner"><span className="text-slate-600 font-black uppercase text-[9px] tracking-widest">Agents</span><span className="text-red-500 font-black text-lg leading-none">{report.agents || 0}</span></div>
                    <div className="bg-slate-950/60 px-4 py-2 rounded-xl border border-slate-800 flex items-center gap-3 text-xs shadow-inner"><span className="text-slate-600 font-black uppercase text-[9px] tracking-widest">Vehicles</span><span className="text-red-500 font-black text-lg leading-none">{report.vehicles || 0}</span></div>
                  </div>
                  <div className="flex justify-center z-20">
                    {report.verified ? (
                      <div className="flex items-center gap-2 bg-red-950/60 text-red-500 px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-red-900/50 shadow-lg"><span className="text-sm">🛡️</span> VERIFIED</div>
                    ) : !isPending && (
                      <button onClick={(e) => handleToggleVerify(e, report.id || '')} className="bg-slate-800/80 hover:bg-red-900/40 text-slate-400 hover:text-red-400 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-700 hover:border-red-900 transition-all shadow-xl">Vouch for Report</button>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CommunityReports;