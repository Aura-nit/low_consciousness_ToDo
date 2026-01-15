import { useEffect, useRef, useState, useCallback } from 'react';
import Matter from 'matter-js';

export type BoxItem = {
    id: string;
    text: string;
    type: 'normal' | 'denial' | 'tech';
    width: number;
    height: number;
    color: string;
};

export function useMatter() {
    const sceneRef = useRef<HTMLDivElement>(null);
    const engineRef = useRef<Matter.Engine | null>(null);
    const runnerRef = useRef<Matter.Runner | null>(null);
    const [boxes, setBoxes] = useState<BoxItem[]>([]);
    const boxesRef = useRef<Map<string, { body: Matter.Body; element: HTMLDivElement | null }>>(new Map());

    // Colors for normal tasks
    const pastelColors = [
        '#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff', '#fffffc'
    ];

    useEffect(() => {
        if (!sceneRef.current) return;

        // init matter
        const engine = Matter.Engine.create();
        const runner = Matter.Runner.create();

        // Set refs
        engineRef.current = engine;
        runnerRef.current = runner;

        const width = window.innerWidth;
        const height = window.innerHeight;

        // Boundaries
        const ground = Matter.Bodies.rectangle(width / 2, height + 50, width, 100, { isStatic: true });
        const wallLeft = Matter.Bodies.rectangle(-50, height / 2, 100, height * 2, { isStatic: true });
        const wallRight = Matter.Bodies.rectangle(width + 50, height / 2, 100, height * 2, { isStatic: true });

        Matter.Composite.add(engine.world, [ground, wallLeft, wallRight]);

        // Mouse interaction
        const mouse = Matter.Mouse.create(sceneRef.current);
        const mouseConstraint = Matter.MouseConstraint.create(engine, {
            mouse: mouse,
            constraint: {
                stiffness: 0.2,
                render: { visible: false }
            }
        });
        Matter.Composite.add(engine.world, mouseConstraint);

        // Sync DOM
        const handleUpdate = () => {
            boxesRef.current.forEach(({ body, element }) => {
                if (element) {
                    const { x, y } = body.position;
                    const angle = body.angle;
                    element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${angle}rad)`;
                    element.style.borderRadius = '8px';
                    element.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';

                    // Cleanup debris that falls out of world (if we later disable walls or forget)
                    if (y > window.innerHeight + 200) {
                        // Mark for deletion? For now, visuals usually handle it. 
                        // We'll leave it for the main component to handle state sync if needed.
                    }
                }
            });
        };

        Matter.Events.on(engine, 'afterUpdate', handleUpdate);

        // Collision Event for destruction
        const handleCollision = (event: Matter.IEventCollision<Matter.Engine>) => {
            event.pairs.forEach(pair => {
                const bodyA = pair.bodyA;
                const bodyB = pair.bodyB;
                if ((bodyA.label === 'denial' && bodyB.label === 'normal') || (bodyB.label === 'denial' && bodyA.label === 'normal')) {
                    const targetBody = bodyA.label === 'normal' ? bodyA : bodyB;
                    const targetId = (targetBody as any).plugin?.boxId;
                    if (targetId) {
                        // Schedule removal (cannot remove immediately during physics step safely sometimes, but usually ok)
                        // We need to update state, so we dispatch to React.
                        // But we also need to visually kill it NOW.
                        // Let's remove physics body immediately.
                        Matter.Composite.remove(engine.world, targetBody);
                        // And update state via a custom event or checking refs?
                        // Since we are inside the closure, let's use a ref-based queue or just expose a method.
                        // A simple way: dispatch a CustomEvent or use a ref callback.
                        // Ideally we just call setBoxes (if available).

                        // We can't easily call 'setBoxes' from here without strict closure management.
                        // But we can modify boxesRef visually.
                        const entry = boxesRef.current.get(targetId);
                        if (entry && entry.element) {
                            entry.element.style.display = 'none'; // Poof
                        }

                        // Trigger state update later? 
                        // Let's rely on a "garbage collection" approach or specific event.
                        window.dispatchEvent(new CustomEvent('box-crushed', { detail: { id: targetId } }));
                    }
                }
            });
        };
        Matter.Events.on(engine, 'collisionStart', handleCollision);

        Matter.Runner.run(runner, engine);

        return () => {
            Matter.Runner.stop(runner);
            Matter.Engine.clear(engine);
            Matter.Events.off(engine, 'collisionStart', handleCollision); // Cleanup collision listener
            engineRef.current = null;
        };
    }, []);

    // Listen for crush events to sync state
    useEffect(() => {
        const handler = (e: any) => {
            const id = e.detail?.id;
            if (id) {
                setBoxes(prev => prev.filter(b => b.id !== id));
                boxesRef.current.delete(id);
            }
        };
        window.addEventListener('box-crushed', handler);
        return () => window.removeEventListener('box-crushed', handler);
    }, []);

    const addBox = useCallback((text: string, type: 'normal' | 'denial' | 'tech' = 'normal', options?: { x?: number, y?: number }) => {
        if (!engineRef.current) return null;

        const id = Math.random().toString(36).substr(2, 9);
        const isDenial = type === 'denial';
        const isTech = type === 'tech';

        // Dimensions
        const width = isDenial ? 250 : Math.min(200, Math.max(120, text.length * 16 + 40));
        const height = isDenial ? 100 : Math.max(60, Math.ceil(text.length / 10) * 30 + 30);

        const x = options?.x ?? (Math.random() * (window.innerWidth - width) + width / 2);
        const y = options?.y ?? -150;

        // Color selection
        let color = pastelColors[Math.floor(Math.random() * pastelColors.length)];
        if (isDenial) color = '#0f172a';
        if (isTech) color = 'rgba(0, 0, 0, 0.8)'; // Tech uses CSS border/glow, background is dark semi-transparent

        const body = Matter.Bodies.rectangle(x, y, width, height, {
            restitution: isDenial ? 0.1 : (isTech ? 0.8 : 0.6), // Tech is bouncy
            density: isDenial ? 0.1 : 0.001,
            friction: 0.1,
            angle: isDenial ? 0 : (Math.random() - 0.5) * 0.5,
            label: type
        });

        // Store ID on body for easy lookup
        (body as any).plugin = { boxId: id };

        if (isDenial) {
            Matter.Body.setAngularVelocity(body, 0); // Drop straight like a hammer
        } else {
            Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.1);
        }

        Matter.Composite.add(engineRef.current.world, body);

        const newBox: BoxItem = { id, text, type, width, height, color };

        setBoxes(prev => [...prev, newBox]);

        // We defer the ref setting to the React render cycle via a callback ref in the item
        // But since we need the body immediately mapped for the loop, we map it here:
        // We just wait for the element ref to be populated by the component.
        boxesRef.current.set(id, { body, element: null });

        return { id, x, y };
    }, []);

    const setBoxRef = useCallback((id: string, el: HTMLDivElement | null) => {
        const entry = boxesRef.current.get(id);
        if (entry) {
            entry.element = el;
        }
    }, []);

    const forgetAll = useCallback(() => {
        if (!engineRef.current) return;
        engineRef.current.gravity.y = -1.5;

        setTimeout(() => {
            if (!engineRef.current) return;
            engineRef.current.gravity.y = 1;
            // Clean up bodies
            // Matter.Composite.clear(engineRef.current.world, false, true); // Keep static?
            // Actually we need to keep boundaries.
            // Let's iterate bodies and remove non-static
            const world = engineRef.current.world;
            const bodies = Matter.Composite.allBodies(world);
            bodies.forEach(b => {
                if (!b.isStatic) Matter.Composite.remove(world, b);
            });
            setBoxes([]);
            boxesRef.current.clear();
        }, 2000);
    }, []);

    return {
        sceneRef,
        addBox,
        setBoxRef,
        boxes,
        forgetAll
    };
}
