import type { INestApplication } from '@nestjs/common';

/**
 * Built only outside production. The import is dynamic so the document work — walking every
 * controller and its metadata — is the thing production skips, not a boot-time module.
 */
export const setupSwagger = async (app: INestApplication): Promise<void> => {
	const { DocumentBuilder, SwaggerModule } = await import('@nestjs/swagger');

	const document = SwaggerModule.createDocument(
		app,
		new DocumentBuilder()
			.setTitle('Lumo API')
			.setDescription('Auth + RBAC reference implementation for the shared contract')
			.setVersion('0.1.0')
			.addBearerAuth()
			.build(),
	);

	SwaggerModule.setup('docs', app, document, {
		jsonDocumentUrl: 'docs/json',
	});
};
