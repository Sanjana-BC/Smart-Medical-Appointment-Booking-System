const HOSPITAL = {
  name: "Manipal Hospital Mysore",
  address: "No. 85-86, Bangalore-Mysore Ring Road Junction, Bannimantapa A Layout, Siddique Nagar, Mandi Mohalla, Mysuru, Karnataka 570015",
  phone: "+91 821 425 5555",
  hours: "Mon–Sat: 8:00 AM – 8:00 PM  |  Emergency: 24/7",
  // Exact coordinates for Manipal Hospital Mysore - Ring Road, Bannimantapa
  lat: 12.2987,
  lng: 76.5959,
  // Destination name used in Google Maps URL for accurate pin drop
  destination: "Manipal+Hospital+Mysore+Ring+Road+Bannimantapa",
};

const HospitalLocation = () => {
  const handleDirections = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // Use hospital name as destination so Google Maps finds exact pin
          const url = `https://www.google.com/maps/dir/${latitude},${longitude}/${HOSPITAL.destination}`;
          window.open(url, "_blank");
        },
        () => {
          // Fallback: open hospital by name search on Google Maps
          const url = `https://www.google.com/maps/search/?api=1&query=${HOSPITAL.destination}`;
          window.open(url, "_blank");
        }
      );
    } else {
      // Fallback for browsers without geolocation support
      const url = `https://www.google.com/maps/search/?api=1&query=${HOSPITAL.destination}`;
      window.open(url, "_blank");
    }
  };

  return (
    <div style={styles.wrapper}>
      <h3 style={styles.heading}>📍 Visit Us at the Hospital</h3>

      <div style={styles.mapContainer}>
        {/* Correct OpenStreetMap embed for Manipal Hospital Mysore - Nazarbad */}
        <iframe
          title="Hospital Location"
          width="100%"
          height="100%"
          style={{ border: "none", borderRadius: "8px" }}
          loading="lazy"
          src="https://www.openstreetmap.org/export/embed.html?bbox=76.5859,12.2887,76.6059,12.3087&layer=mapnik&marker=12.2987,76.5959"
        />
      </div>

      <div style={styles.infoCard}>
        <div style={styles.infoRow}>
          <span style={styles.icon}>🏥</span>
          <div>
            <p style={styles.infoLabel}>Hospital</p>
            <p style={styles.infoValue}>{HOSPITAL.name}</p>
          </div>
        </div>
        <div style={styles.infoRow}>
          <span style={styles.icon}>📍</span>
          <div>
            <p style={styles.infoLabel}>Address</p>
            <p style={styles.infoValue}>{HOSPITAL.address}</p>
          </div>
        </div>
        <div style={styles.infoRow}>
          <span style={styles.icon}>📞</span>
          <div>
            <p style={styles.infoLabel}>Phone</p>
            <p style={styles.infoValue}>{HOSPITAL.phone}</p>
          </div>
        </div>
        <div style={styles.infoRow}>
          <span style={styles.icon}>🕐</span>
          <div>
            <p style={styles.infoLabel}>Working Hours</p>
            <p style={styles.infoValue}>{HOSPITAL.hours}</p>
          </div>
        </div>
      </div>

      <button style={styles.button} onClick={handleDirections}>
        🗺️ Get Directions from My Location
      </button>
    </div>
  );
};

const styles = {
  wrapper: {
    backgroundColor: "white",
    borderRadius: "10px",
    padding: "24px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
    marginTop: "24px",
    border: "1px solid #e2e8f0",
  },
  heading: {
    fontSize: "18px",
    fontWeight: "700",
    color: "#2d3748",
    marginBottom: "16px",
  },
  mapContainer: {
    width: "100%",
    height: "280px",
    borderRadius: "8px",
    overflow: "hidden",
    marginBottom: "16px",
    border: "1px solid #e2e8f0",
  },
  infoCard: {
    backgroundColor: "#f7fafc",
    borderRadius: "8px",
    padding: "16px",
    marginBottom: "16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  infoRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
  },
  icon: { fontSize: "18px", marginTop: "2px" },
  infoLabel: {
    fontSize: "11px",
    color: "#718096",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "2px",
  },
  infoValue: {
    fontSize: "14px",
    color: "#2d3748",
    fontWeight: "500",
  },
  button: {
    width: "100%",
    padding: "12px",
    backgroundColor: "#4299e1",
    color: "white",
    border: "none",
    borderRadius: "5px",
    fontSize: "15px",
    cursor: "pointer",
    fontWeight: "500",
  },
};

export default HospitalLocation;