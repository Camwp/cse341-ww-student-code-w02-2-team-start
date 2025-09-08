// swagger/autogen.js
const swaggerAutogen = require('swagger-autogen')();

const doc = {
    info: {
        title: 'Temples API',
        description: 'Swagger docs for the temples endpoints (requires apiKey header for reads).'
    },
    host: 'localhost:8080',
    basePath: '/',
    schemes: ['http'],
    tags: [{ name: 'Temples', description: 'Temple endpoints' }],
    securityDefinitions: {
        ApiKeyAuth: { type: 'apiKey', in: 'header', name: 'apiKey' }
    },
    security: [{ ApiKeyAuth: [] }],
    definitions: {
        Temple: {
            temple_id: 1,
            name: 'Sacramento California Temple',
            location: 'Folsom, CA, USA',
            dedicated: '2006-09-03',
            additionalInfo: true
        },
        TempleCreate: {
            temple_id: 123,
            name: 'New Temple',
            description: 'Optional text',
            location: 'City, Country',
            dedicated: 'YYYY-MM-DD',
            additionalInfo: false
        },
        // NEW:
        TempleStatusUpdate: { status: 'Announced' },
        TempleBulkInput: {
            items: [
                { $ref: '#/definitions/TempleCreate' },
                { $ref: '#/definitions/TempleCreate' }
            ]
        },
        TempleBulkResult: {
            inserted: 2,
            failed: 0,
            errors: []
        },
        TempleStats: {
            total: 335,
            byStatus: { Announced: 50, 'Under Construction': 70, Dedicated: 215 },
            byCountryTop: [{ country: 'USA', count: 170 }, { country: 'Brazil', count: 20 }]
        },
        CountriesList: ['USA', 'Brazil', 'Mexico'],
        Error: { message: 'Something went wrong' }
    }
};

const outputFile = './swagger/swagger-output.json';
const endpointsFiles = [
    './index.js'
];

swaggerAutogen(outputFile, endpointsFiles, doc).then(() => {
    console.log('✅ swagger-output.json generated');
});
