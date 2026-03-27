import { Router } from 'express';
import { PersonSchema, CreatePersonSchema, UpdatePersonSchema } from '../schemas/Person.js';
import { repositories } from '../../../runtime/repositories.js';
import { hooks } from '../../../runtime/hooks.js';

export const personRouter = Router();

// CREATE
personRouter.post('/persons', async (req, res, next) => {
  try {
    const validated = CreatePersonSchema.parse(req.body);
    const modified = await hooks.persons.beforeCreate?.(validated) ?? validated;
    const person = await repositories.person.create(modified);
    await hooks.persons.afterCreate?.(person);
    res.status(201).json(person);
  } catch (error) {
    next(error);
  }
});

// READ ALL
personRouter.get('/persons', async (req, res, next) => {
  try {
    const { page, limit, sort, ...filters } = req.query;
    const result = await repositories.person.findAll({
      page: page ? parseInt(page as string) : undefined,
      limit: limit ? parseInt(limit as string) : undefined,
      sort: sort as string,
      filters
    });
    res.json(result);
  } catch (error) {
    next(error);
  }
});

// READ ONE
personRouter.get('/persons/:id', async (req, res, next) => {
  try {
    const person = await repositories.person.findById(req.params.id);
    if (!person) {
      return res.status(404).json({ error: 'Person not found' });
    }
    res.json(person);
  } catch (error) {
    next(error);
  }
});

// UPDATE
personRouter.patch('/persons/:id', async (req, res, next) => {
  try {
    const { version, ...data } = req.body;
    const validated = UpdatePersonSchema.parse(data);
    const modified = await hooks.persons.beforeUpdate?.(req.params.id, validated) ?? validated;
    const person = await repositories.person.update(req.params.id, version, modified);
    await hooks.persons.afterUpdate?.(person);
    res.json(person);
  } catch (error) {
    next(error);
  }
});

// DELETE
personRouter.delete('/persons/:id', async (req, res, next) => {
  try {
    await hooks.persons.beforeDelete?.(req.params.id);
    await repositories.person.delete(req.params.id);
    await hooks.persons.afterDelete?.(req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
