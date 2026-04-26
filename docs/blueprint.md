# **App Name**: Aetherlock AI

## Core Features:

- User Dashboard & Input: A clean, modern dark UI where users can manually add processes and resources, and view the current system state in real time. It will also display immediate alerts if a deadlock risk is detected by the system.
- Real-time System State Management: Utilizes WebSockets or polling to construct and maintain a dynamic Resource Allocation Graph (RAG) based on current process and resource allocation, ensuring the UI reflects the system's state instantly.
- Deadlock Detection Engine: Implements graph algorithms, specifically Depth-First Search (DFS), to detect cycles within the Resource Allocation Graph and unequivocally determine if a deadlock currently exists in the system (YES/NO).
- AI Deadlock Prediction Tool: A Python microservice houses an AI tool (Scikit-learn) that takes process allocation and request patterns as input to predict the probability (0-100%) of a future deadlock occurrence, trained on synthetic datasets.
- Interactive Graph Visualization: An interactive, animated visualization using D3.js or Chart.js that dynamically displays the Resource Allocation Graph. Nodes represent processes and resources, and detected deadlock cycles are clearly highlighted in red.
- Admin Dataset Management: A simplified admin interface to manage the datasets used for training and refining the AI prediction model, crucial for improving its accuracy and performance over time.

## Style Guidelines:

- The primary color, reflecting technology and dynamism, is a vibrant electric blue: #617EFF (RGB: 97, 126, 255).
- The background utilizes a dark, almost black hue with a subtle blue tint, ideal for a monitoring system and 'dark theme' aesthetic: #1D1F23 (RGB: 29, 31, 35).
- An accent color, providing clear contrast and highlights for alerts and interactive elements, is a bright cyan: #52D1FF (RGB: 82, 209, 255).
- For a modern, tech-centric feel, headlines and short text will use 'Space Grotesk' (sans-serif), while body text and data labels will utilize 'Inter' (sans-serif) for optimal readability.
- Any displayed code snippets, logs, or system diagnostics will use 'Source Code Pro' (monospace sans-serif) to ensure clear legibility.
- Implement 'glassmorphism' effects with frosted translucency for key UI elements like cards and data displays, providing depth and a premium feel over the dark background.
- Subtle, smooth animations (Framer Motion) for state changes, data updates, and graph transitions to enhance the 'real-time monitoring' experience and visual appeal.