# WebGL 2D Scene with Animations

A beautiful interactive 2D scene rendered with WebGL, featuring various animated elements and different rendering modes.

## Features

- **Interactive Rendering Modes**:
  - Points rendering
  - Wireframe mode
  - Solid mode (default)

- **Animated Elements**:
  - Rotating windmill blades
  - Moving boats on the river
  - Pulsating stars
  - Moon with rotating rays

- **Scene Elements**:
  - House with windows and door
  - Mountains and trees
  - River with waves
  - Road and grass
  - Cloud and stars
  - Car

## Technologies Used

- WebGL for hardware-accelerated rendering
- glMatrix library for matrix operations
- Pure JavaScript for animation and interaction
- HTML5 and CSS3 for structure and styling

## How to Run

1. Save the provided code as an HTML file (e.g., `index.html`)
2. Open the file in a modern web browser that supports WebGL
3. Use the buttons to switch between different rendering modes

## Controls

- **Points Rendering**: Renders the scene as points
- **Wireframe Mode**: Renders only the outlines of shapes
- **Solid Mode**: Renders filled shapes (default)

## Browser Compatibility

This project works best in modern browsers that support WebGL:
- Chrome 30+
- Firefox 26+
- Safari 8+
- Edge 79+

## Code Structure

The implementation consists of:
- Vertex and fragment shaders for rendering
- Buffer initialization for different shapes (squares, triangles, circles)
- Drawing functions for each scene element
- Animation loop for smooth transitions
- Event handlers for user interaction

## License

This project is provided for educational purposes. Feel free to use and modify the code.