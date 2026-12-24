# Shared TypeScript package

Use this workspace when the web and API projects genuinely need the same TypeScript contract, type, framework-independent validator, or utility. Keep UI behavior in the web workspace and business rules, authorization, and persistence in the API workspace. Add a shared abstraction only when both consumers have a stable need for it, and review changes for compatibility with each consumer.
