# **App Name**: GlassForge Sentinel

## Core Features:

- Factory Overview Display: A section displaying 5 rollers as machine cards. Each card shows Roller ID and health status (Green=healthy, Yellow=warning, Red=critical), fetched from the backend's /rollers and /roller/{id}/status endpoints every 3 seconds. Includes an animated pulse for critical machines. Gracefully handles loading and error states.
- Machine Health Data Visualization: Charts (using Recharts) displaying real-time data for Temperature timeline, Vibration timeline, and Speed trend, fetched from the backend's /roller/{id}/status endpoint every 3 seconds. Includes handling for loading data and network errors.
- Remaining Useful Life (RUL) Panel: Visually displays the predicted Remaining Useful Life as a countdown timer and a circular progress ring. This data is fetched from the backend's /roller/{id}/status endpoint every 3 seconds, with appropriate loading and error feedback.
- Failure Simulation & Remediation Tool: An interactive panel where users can input failure scenarios (e.g., 'simulate vibration spike'). This triggers a POST request to the backend's /simulate_failure endpoint, which returns animated degradation graphs and provides AI-generated textual recommendations using a reasoning tool for remediation.
- Real-time Alert Feed: A panel displaying real-time alerts and notifications, including roller-specific issues, RUL updates, and suggested actions. Alerts are fetched from the backend's /alerts endpoint every 3 seconds, showing loading indicators and error messages when necessary.
- Global Navigation: A top navigation bar featuring the application logo ('GlassForge Sentinel'), a global status indicator (potentially reflecting backend connectivity), and a simulation toggle button.
- Backend Integration & Real-time Updates: Handles all communication with the FastAPI backend at http://localhost:8000 using fetch or axios, ensuring data synchronization for the dashboard every 3 seconds. Manages loading states and displays user-friendly error messages for all backend interactions.
- Animated Machine Map: An interactive visualization displaying rollers connected in a horizontal conveyor line with glowing connections, where machine color changes dynamically based on health status.
- Factory Health Heatmap: A visual heatmap overlay displaying machine health intensity across the factory layout, providing an at-a-glance overview of potential hotspots.
- Dynamic Alert Visuals: Critical alerts trigger subtle card shaking animations and intense red glowing effects to ensure immediate user attention.
- Framer Motion Enhanced Transitions: Leveraging Framer Motion for smooth and engaging animations during machine state changes, chart updates, and alert appearances, providing a fluid and modern user experience.
- Enhanced Failure Simulation Viewer: Displaying simulated failure graphs with dynamic, glowing traces to visually represent degradation scenarios and their progression over time.

## Style Guidelines:

- Overall dark theme for the interface, providing a futuristic and high-contrast look, consistent with a cyberpunk industrial monitoring aesthetic.
- Glowing indicators to highlight status, active elements, and provide a cyberpunk aesthetic.
- Color codes for machine health status: Green for healthy, Yellow for warning, and Red for critical conditions.
- Incorporation of neon accents (e.g., vibrant blues, electric greens, and glowing reds) to highlight active components, data trends, and critical statuses, enhancing the cyberpunk aesthetic.
- A cyberpunk industrial monitoring interface aesthetic across the dashboard, designed to resemble a futuristic factory control center.
- Glassmorphism cards for displaying information, adding a modern and futuristic feel with frosted, translucent effects.
- Top navigation bar containing the logo, a global status indicator, and a simulation toggle button.
- Main dashboard organized into a clear grid layout with distinct sections for different types of information.
- Individual machine information within the 'Factory Overview' section presented in a card format.
- Smooth and subtle animations for transitions, data updates, and interactive elements to enhance user experience, utilizing Framer Motion for fluid interactions.
- An animated pulse effect for critical machine cards in the Factory Overview, with machine colors changing based on health.
- Animated degradation graphs displayed within the Failure Forge simulation panel, featuring glowing traces.
- Critical alerts should feature subtle card shaking and red glowing animations to draw immediate attention.