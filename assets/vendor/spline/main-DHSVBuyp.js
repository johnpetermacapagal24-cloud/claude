/* Stand-in for the reference build's main bundle. The Spline runtime files import only its
   module-preload helper from here, so this file runs the import it is handed and nothing else. */
export const tt = (load) => load();
