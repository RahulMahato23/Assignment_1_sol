// WebGL context setup
        const canvas = document.getElementById('glCanvas');
        const gl = canvas.getContext('webgl');
        
        if (!gl) {
            alert('WebGL not supported by your browser');
            throw new Error('WebGL not supported');
        }
        
        // Set canvas size
        canvas.width = 600;
        canvas.height = 600;
        
        // Set viewport
        gl.viewport(0, 0, canvas.width, canvas.height);
        
        // Vertex shader source
        const vsSource = `
            attribute vec2 aVertexPosition;
            attribute vec4 aVertexColor;
            
            uniform mat3 uModelViewMatrix;
            
            varying vec4 vColor;
            
            void main(void) {
                vec3 transformed = uModelViewMatrix * vec3(aVertexPosition, 1.0);
                gl_Position = vec4(transformed.xy, 0.0, 1.0);
                vColor = aVertexColor;
                gl_PointSize = 3.0;
            }
        `;
        
        // Fragment shader source
        const fsSource = `
            precision mediump float;
            
            varying vec4 vColor;
            
            void main(void) {
                gl_FragColor = vColor;
            }
        `;
        
        // Compile shader
        function compileShader(source, type) {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
                gl.deleteShader(shader);
                return null;
            }
            
            return shader;
        }
        
        // Initialize shaders
        const vertexShader = compileShader(vsSource, gl.VERTEX_SHADER);
        const fragmentShader = compileShader(fsSource, gl.FRAGMENT_SHADER);
        
        // Create shader program
        const shaderProgram = gl.createProgram();
        gl.attachShader(shaderProgram, vertexShader);
        gl.attachShader(shaderProgram, fragmentShader);
        gl.linkProgram(shaderProgram);
        
        if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
            console.error('Shader program linking error:', gl.getProgramInfoLog(shaderProgram));
        }
        
        gl.useProgram(shaderProgram);
        
        // Get attribute and uniform locations
        shaderProgram.vertexPositionAttribute = gl.getAttribLocation(shaderProgram, 'aVertexPosition');
        gl.enableVertexAttribArray(shaderProgram.vertexPositionAttribute);
        
        shaderProgram.vertexColorAttribute = gl.getAttribLocation(shaderProgram, 'aVertexColor');
        gl.enableVertexAttribArray(shaderProgram.vertexColorAttribute);
        
        shaderProgram.modelViewMatrixUniform = gl.getUniformLocation(shaderProgram, 'uModelViewMatrix');
        
        // Initialize buffers for shapes
        const squareBuffer = initSquareBuffer();
        const triangleBuffer = initTriangleBuffer();
        const circleBuffer = initCircleBuffer(32);
        
        // Drawing mode
        let drawingMode = gl.TRIANGLES;
        
        // Animation variables
        let starScale = 1.0;
        let starScaleDirection = 1;
        let windmillRotation = 0;
        let raysRotation = 0;
        let boat1Position = -0.7;
        let boat1Direction = 1;
        let boat2Position = 0.6;
        let boat2Direction = -1;
        let moonDirection = 1;
        
        // Initialize square buffer
        function initSquareBuffer() {
            const vertices = [
                -0.5, -0.5,
                 0.5, -0.5,
                 0.5,  0.5,
                -0.5,  0.5
            ];
            
            const vertexBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
            
            // Create a color buffer that will be updated dynamically
            const colorBuffer = gl.createBuffer();
            
            return {
                vertexBuffer: vertexBuffer,
                colorBuffer: colorBuffer,
                vertexCount: 4
            };
        }
        
        // Initialize triangle buffer
        function initTriangleBuffer() {
            const vertices = [
                0.0,  0.5,
               -0.5, -0.5,
                0.5, -0.5
            ];
            
            const vertexBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
            
            // Create a color buffer that will be updated dynamically
            const colorBuffer = gl.createBuffer();
            
            return {
                vertexBuffer: vertexBuffer,
                colorBuffer: colorBuffer,
                vertexCount: 3
            };
        }
        
        // Initialize circle buffer
        function initCircleBuffer(segments) {
            const vertices = [];
            
            // Center point
            vertices.push(0, 0);
            
            for (let i = 0; i <= segments; i++) {
                const angle = i * 2 * Math.PI / segments;
                vertices.push(Math.cos(angle) * 0.5, Math.sin(angle) * 0.5);
            }
            
            const vertexBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
            
            // Create a color buffer that will be updated dynamically
            const colorBuffer = gl.createBuffer();
            
            return {
                vertexBuffer: vertexBuffer,
                colorBuffer: colorBuffer,
                vertexCount: segments + 2
            };
        }
        
        // Draw functions for each shape
        function drawSquare(transformMatrix, color) {
            drawShape(squareBuffer, transformMatrix, color, gl.TRIANGLE_FAN);
        }
        
        function drawTriangle(transformMatrix, color) {
            drawShape(triangleBuffer, transformMatrix, color, gl.TRIANGLES);
        }
        
        function drawCircle(transformMatrix, color) {
            drawShape(circleBuffer, transformMatrix, color, gl.TRIANGLE_FAN);
        }

        function drawCustomTriangle(v1, v2, v3, color) {
            // Create a buffer for the custom triangle
            const vertices = [
                v1[0], v1[1],
                v2[0], v2[1],
                v3[0], v3[1]
            ];
            const vertexBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

            // Create color buffer
            const colorData = [...color, ...color, ...color];
            const colorBuffer = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colorData), gl.DYNAMIC_DRAW);

            // Set up attributes
            gl.uniformMatrix3fv(shaderProgram.modelViewMatrixUniform, false, mat3.create());
            gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
            gl.vertexAttribPointer(shaderProgram.vertexPositionAttribute, 2, gl.FLOAT, false, 0, 0);

            gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
            gl.vertexAttribPointer(shaderProgram.vertexColorAttribute, 4, gl.FLOAT, false, 0, 0);

            // Draw the triangle based on current mode
            if (drawingMode === gl.POINTS) {
                gl.drawArrays(gl.POINTS, 0, 3);
            } else if (drawingMode === gl.LINE_LOOP) {
                gl.drawArrays(gl.LINE_LOOP, 0, 3);
            } else {
                gl.drawArrays(gl.TRIANGLES, 0, 3);
            }
        }
        
        function drawShape(buffer, transformMatrix, color, originalDrawMode) {
            // Set the transformation matrix
            gl.uniformMatrix3fv(shaderProgram.modelViewMatrixUniform, false, transformMatrix);
            
            // Bind the position buffer
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer.vertexBuffer);
            gl.vertexAttribPointer(shaderProgram.vertexPositionAttribute, 2, gl.FLOAT, false, 0, 0);
            
            // Create and bind color data
            const colorData = [];
            for (let i = 0; i < buffer.vertexCount; i++) {
                colorData.push(...color);
            }
            
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer.colorBuffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colorData), gl.DYNAMIC_DRAW);
            gl.vertexAttribPointer(shaderProgram.vertexColorAttribute, 4, gl.FLOAT, false, 0, 0);
            
            // Draw the shape based on current mode
            if (drawingMode === gl.POINTS) {
                gl.drawArrays(gl.POINTS, 0, buffer.vertexCount);
            } else if (drawingMode === gl.LINE_LOOP) {
                if (buffer === circleBuffer) {
                    // For circles, draw a line loop without the center point
                    gl.drawArrays(gl.LINE_LOOP, 1, buffer.vertexCount - 1);
                } else {
                    gl.drawArrays(gl.LINE_LOOP, 0, buffer.vertexCount);
                }
            } else {
                gl.drawArrays(originalDrawMode, 0, buffer.vertexCount);
            }
        }
        
        function drawMoon() {
            transform = mat3.create();
            mat3.translate(transform, transform, [-0.65, 0.75]);
            mat3.scale(transform, transform, [0.25, 0.25]);
            drawCircle(transform, [0.95, 0.95, 0.95, 1.0]);

            // Draw moon rays
            for (let i = 0; i < 8; i++) {
                transform = mat3.create();
                mat3.translate(transform, transform, [-0.65, 0.75]);
                mat3.rotate(transform, transform, raysRotation + i * Math.PI/4);
                mat3.scale(transform, transform, [0.005, 0.32]);
                drawSquare(transform, [0.95, 0.95, 0.95, 1.0]);
            }
        }

        // Draw a star at (x, y) with a given scale and color
        function drawStar(x, y, scale, color) {
            for (let i = 0; i < 4; i++) {
                let transform = mat3.create();
                mat3.translate(transform, transform, [x, y]);
                mat3.rotate(transform, transform, i * Math.PI / 2);
                // Move the triangle outward so the tip is away from the center
                mat3.translate(transform, transform, [0, 0.045 * scale]);
                mat3.scale(transform, transform, [0.03 * scale, 0.09 * scale]);
                drawTriangle(transform, color);
            }
        }

        function drawStars() {
            const starPositions = [
                [0.35, 0.75], [0.5, 0.9], [-0.1, 0.55],
                [-0.15, 0.45], [-0.25, 0.7]
            ];
            const starScales = [0.5, 0.3, 0.3, 0.2, 0.3];
            starPositions.forEach((pos, idx) => {
                drawStar(pos[0], pos[1], starScale * starScales[idx], [1.0, 1.0, 1.0, 1.0]);
            });
        }

        function drawCloud() {         
            transform = mat3.create();
            mat3.translate(transform, transform, [-0.85, 0.5]);
            mat3.scale(transform, transform, [0.4, 0.25]);
            drawCircle(transform, [0.75, 0.75, 0.75, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.65, 0.47]);
            mat3.scale(transform, transform, [0.3, 0.18]);
            drawCircle(transform, [1.0, 1.0, 1.0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.45, 0.47]);
            mat3.scale(transform, transform, [0.2, 0.13]);
            drawCircle(transform, [0.75, 0.75, 0.75, 0.8]);
        }
        
        function drawGround() {
            transform = mat3.create();
            mat3.translate(transform, transform, [0.0, -0.5]);
            mat3.scale(transform, transform, [2.0, 1.0]);
            drawSquare(transform, [0, 0.9, 0.5, 1.0]);
        }

        function drawRiver() {
            transform = mat3.create();
            mat3.translate(transform, transform, [0.0, -0.15]);
            mat3.scale(transform, transform, [2.0, 0.23]);
            drawSquare(transform, [0.0, 0.4, 1, 1.0]);
        }

        function drawMountains() {
            drawCustomTriangle(
                [-0.4, 0], // left base
                [0, 0.3],  // peak
                [0.75, 0],  // right base
                [0.59, 0.47, 0.32, 1.0] // color
            );
            
            drawCustomTriangle(
                [0.4, 0],
                [0.77, 0.15],
                [1.25, 0],
                [0.59, 0.47, 0.32, 1.0]
            );

            drawCustomTriangle(
                [-0.98, 0], 
                [-0.7, 0.17],  
                [0, 0],  
                [0.59, 0.47, 0.32, 1.0] 
            );

            drawCustomTriangle(
                [-0.6, 0], 
                [0, 0.3],  
                [-0.4, 0],  
                [0.5, 0.36, 0.26, 1.0] 
            );

            drawCustomTriangle(
                [-1.15, 0], 
                [-0.7, 0.17],  
                [-0.98, 0],  
                [0.5, 0.36, 0.26, 1.0] 
            );
        }

        function drawTree(x, y, trunkHeight = 0.25, trunkWidth = 0.035, leafHeight = 0.13, leafWidth = 0.38) {
            // Draw trunk (rectangle)
            let transform = mat3.create();
            mat3.translate(transform, transform, [x, y - trunkHeight / 2]);
            mat3.scale(transform, transform, [trunkWidth, trunkHeight]);
            drawSquare(transform, [0.5, 0.3, 0.3, 1.0]); // brown

            // Colors for the three triangles (bottom to top)
            const leafColors = [
                [0, 0.6, 0.3, 1.0],   // dark green
                [0.3, 0.7, 0.3, 1.0],   // medium green
                [0.4, 0.8, 0.3, 1.0]    // light green
            ];

            // Draw three triangles, all same size, stacked vertically
            for (let i = 0; i < 3; i++) {
                let yOffset = y + trunkHeight / 2.5 + i * (leafHeight * 0.2);
                transform = mat3.create();
                mat3.translate(transform, transform, [x, yOffset]);
                mat3.scale(transform, transform, [leafWidth * (1 + i * 0.1), leafHeight * (1 + i * 0.1)]);
                drawTriangle(transform, leafColors[i]);
            }
        }

        function drawWaves() {
            let transform = mat3.create();
            mat3.translate(transform, transform, [0, -0.1]);
            mat3.scale(transform, transform, [0.4, 0.005]);
            drawSquare(transform, [0.46, 0.65, 0.94, 1.0]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.7, -0.15]);
            mat3.scale(transform, transform, [0.4, 0.005]);
            drawSquare(transform, [0.46, 0.65, 0.94, 1.0]);

            transform = mat3.create();
            mat3.translate(transform, transform, [0.7, -0.23]);
            mat3.scale(transform, transform, [0.4, 0.005]);
            drawSquare(transform, [0.46, 0.65, 0.94, 1.0]);
        }

        function drawBoat(x, y, scale = 1, flagColor = [1.0, 0.0, 0.0, 1.0]) {
            // Boat body
            let transform = mat3.create();
            mat3.translate(transform, transform, [x, y]);
            mat3.scale(transform, transform, [0.24 * scale, 0.07 * scale]);
            drawSquare(transform, [0.85, 0.85, 0.85, 1.0]);

            // Left triangle (front)
            drawCustomTriangle(
                [x - 0.12 * scale, y - 0.035 * scale], // left-bottom of square
                [x - 0.12 * scale, y + 0.035 * scale], // left-top of square
                [x - 0.17 * scale, y + 0.035 * scale],                 // left tip
                [0.85, 0.85, 0.85, 1.0]
            );

            // Right triangle (back)
            drawCustomTriangle(
                [x + 0.12 * scale, y - 0.035 * scale], // right-bottom of square
                [x + 0.12 * scale, y + 0.035 * scale], // right-top of square
                [x + 0.17 * scale, y + 0.035 * scale],                 // right tip
                [0.85, 0.85, 0.85, 1.0]
            );

            // Mast
            transform = mat3.create();
            mat3.translate(transform, transform, [x, y + 0.17 * scale]);
            mat3.scale(transform, transform, [0.012 * scale, 0.27 * scale]);
            drawSquare(transform, [0.1, 0.1, 0.1, 1.0]);

            // Flag (triangle)
            transform = mat3.create();
            mat3.translate(transform, transform, [x + 0.11 * scale, y + 0.17 * scale]);
            mat3.rotate(transform, transform, -Math.PI / 2); // 90 degrees clockwise
            mat3.scale(transform, transform, [0.2 * scale, 0.2 * scale]);
            drawTriangle(transform, flagColor);

            // Slant rope (thin rectangle from mast top to front of boat)
            let ropeTransform = mat3.create();
            // Start at mast base
            mat3.translate(ropeTransform, ropeTransform, [x - 0.07 * scale, y + 0.15 * scale]);
            // Rotate to slant towards the front of the boat (about -50 degrees)
            mat3.rotate(ropeTransform, ropeTransform, -Math.PI / 6);
            // Scale to make it thin and long enough
            mat3.scale(ropeTransform, ropeTransform, [0.005 * scale, 0.27 * scale]);
            drawSquare(ropeTransform, [0.1, 0.1, 0.1, 1.0]);
        }

        function drawRoad() {
            // Road made of three triangles for perspective effect
            drawCustomTriangle(
                [0.03, -1.0],   // far left bottom
                [-0.25, -0.26],  // near left top
                [1.0, -1.0],     // center bottom
                [0.4, 0.7, 0.2, 1.0] // dark gray
            );

            drawCustomTriangle(
                [1.0, -1.0],     // center bottom
                [-0.25, -0.26],  // near left top
                [0.03, -0.26],   // near right top
                [0.4, 0.7, 0.2, 1.0] // slightly lighter gray
            );

            drawCustomTriangle(
                [1.0, -1.0],     // center bottom
                [0.03, -0.26],   // near right top
                [3, -1.0],    // far right bottom
                [0.4, 0.7, 0.2, 1.0] // dark gray
            );
        }

        function drawGrass() {
            transform = mat3.create();
            mat3.translate(transform, transform, [0.85, -0.45]);
            mat3.scale(transform, transform, [0.2, 0.15]);
            drawCircle(transform, [0, 0.7, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [1, -0.45]);
            mat3.scale(transform, transform, [0.25, 0.19]);
            drawCircle(transform, [0, 0.6, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.35, -1.03]);
            mat3.scale(transform, transform, [0.2, 0.15]);
            drawCircle(transform, [0, 0.7, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [0.1, -1.05]);
            mat3.scale(transform, transform, [0.2, 0.15]);
            drawCircle(transform, [0, 0.4, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.12, -1.02]);
            mat3.scale(transform, transform, [0.4, 0.25]);
            drawCircle(transform, [0, 0.6, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.4, -0.55]);
            mat3.scale(transform, transform, [0.2, 0.12]);
            drawCircle(transform, [0, 0.7, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.15, -0.55]);
            mat3.scale(transform, transform, [0.12, 0.1]);
            drawCircle(transform, [0, 0.4, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.27, -0.53]);
            mat3.scale(transform, transform, [0.23, 0.15]);
            drawCircle(transform, [0, 0.6, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.99, -0.56]);
            mat3.scale(transform, transform, [0.15, 0.1]);
            drawCircle(transform, [0, 0.7, 0, 0.8]);

            transform = mat3.create();
            mat3.translate(transform, transform, [-0.89, -0.56]);
            mat3.scale(transform, transform, [0.18, 0.12]);
            drawCircle(transform, [0, 0.6, 0, 0.8]);
        }

        function drawHouse() {
            // House body
            let transform = mat3.create();
            mat3.translate(transform, transform, [-0.6, -0.5]);
            mat3.scale(transform, transform, [0.45, 0.25]);
            drawSquare(transform, [1.0, 1.0, 1.0, 1.0]); // white

            // Main roof rectangle (elongated square)
            transform = mat3.create();
            mat3.translate(transform, transform, [-0.6, -0.28]);
            mat3.scale(transform, transform, [0.45, 0.2]);
            drawSquare(transform, [1.0, 0.27, 0.0, 1.0]); // orange

            // Left roof triangle
            drawCustomTriangle(
                [-0.92, -0.38], // left base
                [-0.82, -0.38], // right base
                [-0.82, -0.18],  // top
                [1.0, 0.27, 0.0, 1.0]
            );

            // Right roof triangle
            drawCustomTriangle(
                [-0.28, -0.38], // left base
                [-0.38, -0.38],  // top
                [-0.38, -0.18],  // right top
                [1.0, 0.27, 0.0, 1.0]
            );

            // Door
            transform = mat3.create();
            mat3.translate(transform, transform, [-0.6, -0.54]);
            mat3.scale(transform, transform, [0.08, 0.17]);
            drawSquare(transform, [1.0, 0.8, 0.0, 1.0]); // yellow

            // Left window
            transform = mat3.create();
            mat3.translate(transform, transform, [-0.72, -0.46]);
            mat3.scale(transform, transform, [0.07, 0.07]);
            drawSquare(transform, [1.0, 0.8, 0.0, 1.0]); // yellow

            // Right window
            transform = mat3.create();
            mat3.translate(transform, transform, [-0.46, -0.46]);
            mat3.scale(transform, transform, [0.07, 0.07]);
            drawSquare(transform, [1.0, 0.8, 0.0, 1.0]); // yellow
        }

        function drawCar(x = -0.6, y = -0.7, scale = 1) {
            // Car roof (half circle)
            let transform = mat3.create();
            mat3.translate(transform, transform, [x, y + 0.05 * scale]);
            mat3.scale(transform, transform, [0.3 * scale, 0.18 * scale]);
            drawCircle(transform, [0.07, 0.32, 0.62, 1.0]);

            // Left wheel (circle)
            transform = mat3.create();
            mat3.translate(transform, transform, [x - 0.09 * scale, y - 0.06 * scale]);
            mat3.scale(transform, transform, [0.08 * scale, 0.08 * scale]);
            drawCircle(transform, [0.1, 0.1, 0.1, 1.0]);

            transform = mat3.create();
            mat3.translate(transform, transform, [x - 0.09 * scale, y - 0.06 * scale]);
            mat3.scale(transform, transform, [0.065 * scale, 0.065 * scale]);
            drawCircle(transform, [0.5, 0.5, 0.5, 1.0]);

            // Right wheel (circle)
            transform = mat3.create();
            mat3.translate(transform, transform, [x + 0.09 * scale, y - 0.06 * scale]);
            mat3.scale(transform, transform, [0.08 * scale, 0.08 * scale]);
            drawCircle(transform, [0.1, 0.1, 0.1, 1.0]);

            transform = mat3.create();
            mat3.translate(transform, transform, [x + 0.09 * scale, y - 0.06 * scale]);
            mat3.scale(transform, transform, [0.065 * scale, 0.065 * scale]);
            drawCircle(transform, [0.5, 0.5, 0.5, 1.0]);

            // Car body (rectangle)
            transform = mat3.create();
            mat3.translate(transform, transform, [x, y]);
            mat3.scale(transform, transform, [0.36 * scale, 0.09 * scale]);
            drawSquare(transform, [0.13, 0.62, 0.98, 1.0]); // blue

            drawCustomTriangle(
                [-0.76, -0.845], // left base
                [-0.71, -0.845], // right base
                [-0.71, -0.755],  // top
                [0.13, 0.62, 0.98, 1.0]
            );

            drawCustomTriangle(
                [-0.3, -0.845], 
                [-0.35, -0.845],  
                [-0.35, -0.755],  
                [0.13, 0.62, 0.98, 1.0]
            );

            // Car window (rectangle)
            transform = mat3.create();
            mat3.translate(transform, transform, [x, y + 0.075 * scale]);
            mat3.scale(transform, transform, [0.18 * scale, 0.06 * scale]);
            drawSquare(transform, [0.8, 0.8, 0.8, 1.0]);
        }

        function drawWindmill(x, y, scale = 1, bladeRotation = 0) {
            // Draw pole
            let transform = mat3.create();
            mat3.translate(transform, transform, [x, y - 0.25 * scale]);
            mat3.scale(transform, transform, [0.025 * scale, 0.5 * scale]);
            drawSquare(transform, [0.2, 0.2, 0.2, 1.0]);

            // Draw 4 triangular blades
            for (let i = 0; i < 4; i++) {
                transform = mat3.create();
                mat3.translate(transform, transform, [x, y]);
                mat3.rotate(transform, transform, bladeRotation + i * Math.PI / 2);
                // Move the blade slightly outward so the tip just meets the center
                mat3.translate(transform, transform, [0, 0.09 * scale]);
                mat3.scale(transform, transform, [0.07 * scale, 0.3 * scale]);
                // Flip the triangle so the tip is at the center
                mat3.rotate(transform, transform, Math.PI);
                drawTriangle(transform, [0.9, 0.85, 0.2, 1.0]);
            }

            // Draw center circle
            transform = mat3.create();
            mat3.translate(transform, transform, [x, y]);
            mat3.scale(transform, transform, [0.06 * scale, 0.06 * scale]);
            drawCircle(transform, [0.1, 0.1, 0.1, 1.0]);
        }

        // Draw the scene
        function drawScene() {
            // Clear the canvas
            gl.clearColor(0, 0, 0, 1.0); // Sky blue
            gl.clear(gl.COLOR_BUFFER_BIT);

            // Draw ground
            drawGround();

            // Draw river
            drawRiver();

            // Draw waves
            drawWaves();
            
            // Draw moon
            drawMoon();

            // Draw stars
            drawStars();

            // Draw cloud
            drawCloud();
            
            // Draw mountains
            drawMountains();
            
            // Draw trees
            drawTree(0.77, 0.25, 0.27, 0.045, 0.25, 0.36);
            drawTree(0.5, 0.28, 0.3, 0.045, 0.27, 0.4);
            drawTree(0.25, 0.22, 0.24, 0.04, 0.22, 0.33);
            
            // Draw back (small) boat
            drawBoat(boat2Position, -0.07, 0.5, [0.4, 0.1, 0.7, 1.0]); // purple flag

            // Draw front (big) boat
            drawBoat(boat1Position, -0.15, 1.0, [1.0, 0.0, 0.0, 1.0]); // red flag

            // Draw road
            drawRoad();

            // Draw grass
            drawGrass();
            
            // Draw house
            drawHouse();

            // Draw car
            drawCar(-0.53, -0.8, 1.0);
            
            // Draw big windmill (front)
            drawWindmill(0.65, 0.01, 1.0, windmillRotation);

            // Draw small windmill (back)
            drawWindmill(0.4, 0, 0.6, windmillRotation * 1.1); // slightly faster for variety
        }
        
        // Update animation
        function update() {
            // Update rays rotation
            raysRotation += 0.01;

            // Update windmill rotation
            windmillRotation -= 0.02;
            
            // Update boat 1 (front, big)
            boat1Position += 0.005 * boat1Direction;
            if (boat1Position > 0.8 || boat1Position < -0.8) {
                boat1Direction *= -1;
            }

            // Update boat 2 (back, small)
            boat2Position += 0.003 * boat2Direction;
            if (boat2Position > 0.9 || boat2Position < -0.9) {
                boat2Direction *= -1;
            }

            // Animate star scale
            starScale += 0.01 * starScaleDirection;
            if (starScale > 1.3 || starScale < 0.7) {
                starScaleDirection *= -1;
            }
        }
        
        // Animation loop
        function animate() {
            update();
            drawScene();
            requestAnimationFrame(animate);
        }
        
        // Initialize and start animation
        animate();
        
        // Event listeners for buttons
        document.getElementById('pointsBtn').addEventListener('click', function() {
            drawingMode = gl.POINTS;
            updateButtonActiveState(this);
        });
        
        document.getElementById('wireframeBtn').addEventListener('click', function() {
            drawingMode = gl.LINE_LOOP;
            updateButtonActiveState(this);
        });
        
        document.getElementById('solidBtn').addEventListener('click', function() {
            drawingMode = gl.TRIANGLES;
            updateButtonActiveState(this);
        });
        
        function updateButtonActiveState(activeButton) {
            document.querySelectorAll('button').forEach(btn => {
                btn.classList.remove('active');
            });
            activeButton.classList.add('active');
        }