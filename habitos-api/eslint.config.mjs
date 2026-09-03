// @ts-check
import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/**
 * Prettier NO participa aquí.
 *
 * El estilo obligatorio del proyecto (ARQUITECTURA.md §2.1) usa TABs, `Foo{`
 * sin espacio antes de la llave y `param : Tipo` con espacio antes de los dos
 * puntos. Prettier no puede producir ninguna de esas tres cosas: no son
 * configurables. Con `eslint-plugin-prettier` cargado, `eslint --fix`
 * reescribía todo el repo al estilo por defecto de Prettier.
 *
 * ESLint queda sólo para reglas de código real. El formato lo cuida §2.1.
*/
export default tseslint.config(
  {
    ignores: ['eslint.config.mjs', 'dist/**', 'coverage/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      ecmaVersion: 5,
      sourceType: 'module',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      // El proyecto corre con noImplicitAny y strictNullChecks en false
      // (§22.10): los `any` que cruzan los límites de la app son deliberados.
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      // response.json() y queryRunner.query() devuelven any por contrato;
      // el tipado se recupera con el `as <DTO>` de cada capa.
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      // Las interfaces de feature que sólo especializan un genérico
      // (ILoginUseCase extends IUseCase<...>) quedan vacías a propósito: son
      // el token de inyección de la feature (§7.2, §10).
      '@typescript-eslint/no-empty-object-type': 'off',
      // Los hooks vacíos del contrato de SQLSP (OnError) y los parámetros que
      // sólo existen para fijar la firma de la clase base.
      '@typescript-eslint/no-empty-function': 'off',
      // `as <DTO>` sobre el any de dataSource.query() y response.json() no
      // cambia el tipo para el compilador, pero es obligatorio por §9.3 y
      // §9.5: documenta la forma del renglón que se espera de la BD o de la
      // API. Es contrato, no ruido.
      '@typescript-eslint/no-unnecessary-type-assertion': 'off',
      // ILogger declara Promise<void> para que las implementaciones puedan ser
      // asíncronas (archivo, servicio remoto). ConsoleLogger es síncrono y aun
      // así tiene que cumplir la firma.
      '@typescript-eslint/require-await': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', {
        argsIgnorePattern: '^_|^inputParams$|^mensaje$',
        caughtErrors: 'none',
      }],
    },
  },
);
