import { Person } from './types';
import { v4 as uuidv4 } from 'uuid';

// Starting empty is usually better for "your own OS" feel, 
// but let's provide one example if the array is totally empty on init.
export const SEED_PEOPLE: Person[] = [];