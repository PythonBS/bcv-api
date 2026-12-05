import { bcvScraperService } from '../src/services/bcvScraper.service.js';
import assert from 'node:assert';
import test from 'node:test';

test('BcvScraperService parsearTasa debe convertir números correctamente', () => {
  assert.strictEqual(bcvScraperService.parsearTasa('930,00320000'), 930.0032);
  assert.strictEqual(bcvScraperService.parsearTasa('1.012,51308390'), 1012.5130839);
  assert.strictEqual(bcvScraperService.parsearTasa('139,81646521'), 139.81646521);
  assert.strictEqual(bcvScraperService.parsearTasa('invalido'), null);
  assert.strictEqual(bcvScraperService.parsearTasa(null), null);
});

test('BcvScraperService obtenerTasas debe consultar y retornar las tasas exitosamente', async () => {
  const resultado = await bcvScraperService.obtenerTasas();
  assert.strictEqual(resultado.exito, true);
  assert.strictEqual(resultado.fuente, 'https://www.bcv.org.ve/');
  assert.ok(resultado.tasas);
  assert.ok(resultado.tasas.USD);
  assert.strictEqual(resultado.tasas.USD.codigo, 'USD');
  assert.strictEqual(typeof resultado.tasas.USD.valor, 'number');
});
