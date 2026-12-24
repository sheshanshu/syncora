# Web application

This workspace is reserved for the browser interface used by Syncora's audiences. It will use Next.js App Router, React, and TypeScript. Tailwind CSS and shadcn/ui will support the interface. The planned stack includes React Hook Form and Zod for forms and validation, TanStack Query for API data, and Zustand for client state. Use TanStack Table for data tables, Apache ECharts for charts, and Lucide React for icons.

The web app owns interaction and presentation. It consumes the REST API, whose server-side authorization and tenant isolation govern each request. The [architecture index](../../docs/03-architecture/README.md) describes how the web and API applications fit together.

Local web setup and start commands are pending application initialization.
