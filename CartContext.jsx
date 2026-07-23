@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  html {
    scroll-behavior: smooth;
  }
  body {
    background-color: #0A0A0B;
    color: #F5F5F4;
    font-family: 'Inter', system-ui, sans-serif;
    overflow-x: hidden;
  }
  ::selection {
    background: rgba(255,255,255,0.15);
    color: #fff;
  }
}

@layer components {
  .glow-border {
    border: 1px solid rgba(255,255,255,0.08);
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
  }
  .glow-border:hover {
    border-color: rgba(255,255,255,0.25);
    box-shadow: 0 0 20px rgba(255,255,255,0.05);
  }
}

@layer utilities {
  .text-glow {
    text-shadow: 0 0 30px rgba(255,255,255,0.3);
  }
}

@keyframes toastSlide {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
