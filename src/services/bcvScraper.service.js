import { fetch, Agent } from 'undici';
import { parseHTML } from 'linkedom';

/**
 * Servicio para recopilar (scraping) las tasas oficiales del Banco Central de Venezuela (BCV).
 * utilizando:
 * - undici: Cliente HTTP rápido y moderno para Node.js.
 * - linkedom: Implementación ligera del DOM para parsear y consultar el HTML con selectores CSS.
 */
export class BcvScraperService {
  constructor() {
    this.urlBcv = 'https://www.bcv.org.ve/';
    
    // Configuramos un agente HTTP de undici.
    // 'rejectUnauthorized: false' se utiliza para evitar errores de certificados SSL auto-firmados o desactualizados
    // que a menudo presentan los servidores institucionales.
    this.agente = new Agent({
      connect: { rejectUnauthorized: false }
    });
  }

  /**
   * Parsea una cadena de texto con formato numérico venezolano (ej: "1.012,51308390" o "930,00320000")
   * a un número de tipo float (punto flotante) utilizable en operaciones matemáticas.
   * 
   * @param {string} texto - Texto original extraído del HTML.
   * @returns {number|null} - Número convertido o null si no es válido.
   */
  parsearTasa(texto) {
    if (!texto) return null;
    
    let limpio = texto.trim();
    
    // En Venezuela se usa el punto (.) para los miles y la coma (,) para los decimales.
    // JavaScript requiere el formato internacional (punto para decimales, sin separador de miles).
    if (limpio.includes('.') && limpio.includes(',')) {
      limpio = limpio.replace(/\./g, '').replace(',', '.');
    } else if (limpio.includes(',')) {
      limpio = limpio.replace(',', '.');
    }
    
    const valor = parseFloat(limpio);
    return isNaN(valor) ? null : valor;
  }

  /**
   * Realiza la petición HTTP a la página del BCV, analiza el DOM y extrae las tasas oficiales.
   * 
   * @returns {Promise<Object>} Objeto estructurado con el estado, fuente, fecha valor, marca de tiempo y las tasas.
   */
  async obtenerTasas() {
    try {
      // PASO 1: Realizar la petición HTTP GET utilizando undici (fetch)
      // Enviamos encabezados (Headers) simulando un navegador web real para evitar bloqueos por parte del servidor.
      const respuesta = await fetch(this.urlBcv, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
          'Accept-Language': 'es-ES,es;q=0.9'
        },
        dispatcher: this.agente
      });

      // Validar si la respuesta HTTP fue exitosa (código 200)
      if (!respuesta.ok) {
        throw new Error(`Error al conectar con BCV: ${respuesta.status} ${respuesta.statusText}`);
      }

      // PASO 2: Obtener el contenido HTML de la respuesta como texto plano
      const html = await respuesta.text();

      // PASO 3: Parsear el HTML utilizando linkedom para simular el DOM del navegador en Node.js
      const { document } = parseHTML(html);

      // PASO 4: Extraer la fecha valor oficial publicada en la página
      let fechaValor = null;
      const divFecha = document.querySelector('.pull-right.dinpro.center, .pull-right.fechadefecto, div.pull-right');
      if (divFecha) {
        fechaValor = divFecha.textContent.replace(/\s+/g, ' ').trim();
      }

      // PASO 5: Definir las monedas oficiales que publican en la página principal del BCV con sus respectivos IDs en el HTML
      const identificadoresMonedas = [
        { id: 'dolar', codigo: 'USD', nombre: 'Dólar' },
        { id: 'euro', codigo: 'EUR', nombre: 'Euro' },
        { id: 'yuan', codigo: 'CNY', nombre: 'Yuan' },
        { id: 'lira', codigo: 'TRY', nombre: 'Lira Turca' },
        { id: 'rublo', codigo: 'RUB', nombre: 'Rublo' }
      ];

      const tasas = {};

      // PASO 6: Recorrer cada moneda, buscar su contenedor en el DOM y extraer el valor numérico
      for (const item of identificadoresMonedas) {
        // Buscamos el elemento HTML por su ID único (ej: id="dolar", id="euro")
        const elemento = document.getElementById(item.id);
        
        if (elemento) {
          // Buscamos la etiqueta <strong> donde se encuentra el valor numérico de la tasa
          const elementoStrong = elemento.querySelector('strong.strong-tb, strong');
          const valorBruto = elementoStrong ? elementoStrong.textContent : elemento.textContent;
          
          // Limpiamos y convertimos el texto a número float
          const valor = this.parsearTasa(valorBruto);

          if (valor !== null) {
            tasas[item.codigo] = {
              codigo: item.codigo,
              nombre: item.nombre,
              valor: valor,
              raw: valorBruto.trim() // Guardamos el valor original en texto como referencia
            };
          }
        }
      }

      // PASO 7: Retornar el objeto estructurado con toda la información recopilada
      return {
        exito: true,
        fuente: this.urlBcv,
        fechaValor: fechaValor || new Date().toISOString(),
        marcaTiempo: new Date().toISOString(),
        tasas
      };

    } catch (error) {
      // Capturamos y propagamos cualquier error ocurrido durante el proceso de scraping
      throw new Error(`Fallo en BcvScraperService.obtenerTasas: ${error.message}`);
    }
  }
}

// Exportamos una instancia única (patrón Singleton) y también la clase para flexibilidad
export const bcvScraperService = new BcvScraperService();
