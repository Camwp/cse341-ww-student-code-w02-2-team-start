// routes/temple.js
const routes = require('express').Router();
const temples = require('../controllers/temple.js');

routes.get(
    '/',
    /*
      #swagger.summary = 'List all temples'
      #swagger.tags = ['Temples']
      #swagger.security = [{"ApiKeyAuth": []}]
    */
    temples.findAll
);

routes.post(
    '/',
    /*
      #swagger.summary = 'Create a temple'
      #swagger.tags = ['Temples']
      #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/TempleCreate' } }
      #swagger.responses[201] = { schema: { $ref: '#/definitions/Temple' } }
    */
    temples.create
);


routes.get(
    '/search',
    /*
      #swagger.summary = 'Search temples'
      #swagger.tags = ['Temples']
      #swagger.security = [{"ApiKeyAuth": []}]
      #swagger.parameters['q'] = { in: 'query', type: 'string' }
      #swagger.parameters['page'] = { in: 'query', type: 'integer', default: 1 }
      #swagger.parameters['pageSize'] = { in: 'query', type: 'integer', default: 25 }
      #swagger.responses[200] = {
        schema: { page: 1, pageSize: 25, total: 100, results: [{ $ref: '#/definitions/Temple' }] }
      }
    */
    temples.searchTemples
);

routes.get(
    '/stats',
    /*
      #swagger.summary = 'Aggregate temple statistics'
      #swagger.tags = ['Temples']
      #swagger.security = [{"ApiKeyAuth": []}]
      #swagger.responses[200] = { schema: { $ref: '#/definitions/TempleStats' } }
    */
    temples.statsTemples
);

routes.get(
    '/random',
    /*
      #swagger.summary = 'Return a random temple'
      #swagger.tags = ['Temples']
      #swagger.security = [{"ApiKeyAuth": []}]
      #swagger.responses[200] = { schema: { $ref: '#/definitions/Temple' } }
    */
    temples.randomTemple
);

routes.post(
    '/bulk',
    /*
      #swagger.summary = 'Bulk insert temples'
      #swagger.tags = ['Temples']
      #swagger.security = [{"ApiKeyAuth": []}]
      #swagger.parameters['body'] = { in: 'body', required: true, schema: { $ref: '#/definitions/TempleBulkInput' } }
      #swagger.responses[200] = { schema: { $ref: '#/definitions/TempleBulkResult' } }
    */
    temples.bulkInsertTemples
);

routes.get(
    '/countries',
    /*
      #swagger.summary = 'List distinct countries with temples'
      #swagger.tags = ['Temples']
      #swagger.security = [{"ApiKeyAuth": []}]
      #swagger.responses[200] = { schema: { $ref: '#/definitions/CountriesList' } }
    */
    temples.listCountries
);

routes.put(
    '/:temple_id/dedication',
    /*
      #swagger.summary = 'Update only the dedication date'
      #swagger.tags = ['Temples']
      #swagger.security = [{"ApiKeyAuth": []}]
      #swagger.parameters['temple_id'] = { in: 'path', required: true, type: 'integer' }
      #swagger.parameters['body'] = { in: 'body', required: true, schema: { dedicated: 'YYYY-MM-DD' } }
      #swagger.responses[200] = { schema: { $ref: '#/definitions/Temple' } }
    */
    temples.updateDedication
);

routes.get(
    '/:temple_id',
    /*
      #swagger.summary = 'Get a single temple by temple_id'
      #swagger.tags = ['Temples']
      #swagger.security = [{"ApiKeyAuth": []}]
      #swagger.parameters['temple_id'] = { in: 'path', required: true, type: 'integer' }
      #swagger.responses[200] = { schema: { $ref: '#/definitions/Temple' } }
      #swagger.responses[404] = {}
    */
    temples.findOne
);

module.exports = routes;
