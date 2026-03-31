const http = require('http');
const url = require('url');

let students = [];

// Send JSON response
function sendResponse(res, statusCode, data) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
}

// Email validation
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    // POST /students
    if (path === '/students' && method === 'POST') {
        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {
            try {
                const { name, email, course, year } = JSON.parse(body);

                if (!name || !email || !course || !year) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'All fields are required'
                    });
                }

                if (!isValidEmail(email)) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'Invalid email'
                    });
                }

                if (year < 1 || year > 4) {
                    return sendResponse(res, 400, {
                        success: false,
                        message: 'Year must be 1-4'
                    });
                }

                const student = {
                    id: Date.now().toString(),
                    name,
                    email,
                    course,
                    year
                };

                students.push(student);

                sendResponse(res, 201, {
                    success: true,
                    data: student
                });

            } catch {
                sendResponse(res, 400, {
                    success: false,
                    message: 'Invalid JSON'
                });
            }
        });
    }

    // GET all students
    else if (path === '/students' && method === 'GET') {
        sendResponse(res, 200, {
            success: true,
            data: students
        });
    }

    // GET single student
    else if (path.startsWith('/students/') && method === 'GET') {
        const id = path.split('/')[2];
        const student = students.find(s => s.id === id);

        if (!student) {
            return sendResponse(res, 404, {
                success: false,
                message: 'Student not found'
            });
        }

        sendResponse(res, 200, {
            success: true,
            data: student
        });
    }

    // PUT update student
    else if (path.startsWith('/students/') && method === 'PUT') {
        const id = path.split('/')[2];
        let body = '';

        req.on('data', chunk => body += chunk);

        req.on('end', () => {
            const index = students.findIndex(s => s.id === id);

            if (index === -1) {
                return sendResponse(res, 404, {
                    success: false,
                    message: 'Student not found'
                });
            }

            const { name, email, course, year } = JSON.parse(body);

            students[index] = { id, name, email, course, year };

            sendResponse(res, 200, {
                success: true,
                data: students[index]
            });
        });
    }

    // DELETE student
    else if (path.startsWith('/students/') && method === 'DELETE') {
        const id = path.split('/')[2];
        const index = students.findIndex(s => s.id === id);

        if (index === -1) {
            return sendResponse(res, 404, {
                success: false,
                message: 'Student not found'
            });
        }

        students.splice(index, 1);

        sendResponse(res, 200, {
            success: true,
            message: 'Deleted successfully'
        });
    }

    // 404
    else {
        sendResponse(res, 404, {
            success: false,
            message: 'Route not found'
        });
    }
});

server.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});