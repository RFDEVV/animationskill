# High-Detail 3D & Cartoon World Standards

Whenever a scene uses **Three.js / React Three Fiber** 3D characters, 3D houses, cities, rooms, or 2D/3D cartoons, **never** ship bare primitive boxes, flat untextured walls, or stiff static poses.

## 1. 3D Characters (Three.js / Blocky / Stylized)
- **Articulated multi-part rig:** Separate pivots for pelvis, torso, head, neck, upper/lower arms, hands, upper/lower legs, and shoes so limbs swing naturally with overlap and follow-through.
- **Facial & costume detail:** Expressive eyes (sclera + iris + specular catchlight + blinking eyelids), eyebrows, mouth shapes for lip-sync/emotion, hair silhouette or headwear, collar/jacket lapels, buttons, pockets, or accessories.
- **Continuous idle life:** Subtle breathing chest/shoulder scale, weight shift, eye blinks every 2.5–4 s, and micro head turns. Nobody is ever frozen.

## 2. 3D Houses, Cities & Rooms
- **Architecture:** Never a plain cube! Include foundations/plinths, corner trim/pilasters, pitched or tiled roofs with overhanging eaves & fascia, recessed window frames with mullions + reflective glass + warm interior emission glow, doors with frames/handles/steps, balconies or porches.
- **Street & city dressing:** Sidewalks with curbstones, asphalt road markings, streetlights with emissive halos, power/sign poles, benches, planters, trash bins, passing background silhouettes.
- **Nature & foliage:** Trees built from tapered branching trunks + multi-cluster foliage canopies (icosahedron/sphere clusters with vertex color variation), bushes, grass blades/tufts, rocks, and layered clouds.
- **Interiors:** Baseboards, ceiling molding, framed wall art, desks/monitors/chairs with bevels, lamps casting warm pools, rugs, books/plants/mugs.

## 3. Lighting, Materials & Atmosphere
- Use 3-point + hemisphere/environment lighting (warm key sun with soft shadows, cool sky fill, subtle rim light).
- Differentiate roughness & metalness (`roughness: 0.85` on brick/wood/plaster, `0.2` on glass/chrome) and add procedural canvas normal/noise textures so surfaces never look like flat plastic.
- For **Roblox 3D / Cartoon 3D / Minecraft** projects, use the dedicated engines & look books inside `skills/roblox3d`, `skills/roblox-story`, `skills/cartoon-3d-short`, and `skills/minecraft-story`.
