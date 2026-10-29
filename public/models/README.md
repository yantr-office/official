# Neural section brain model

`brain-hra-v1.3.glb` is a simplified derivative of **Brain-male v1.3**, created by the Human Reference Atlas (HRA) from data in the Allen Brain Reference Atlas (Ding et al., 2016).

- Source: [NIH 3D 3DPX-020960](https://3d.nih.gov/entries/3DPX-020960)
- Creator: Human Reference Atlas (HRA)
- License: [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)
- Required attribution: “Brain-male v1.3, Human Reference Atlas (HRA), based on the Allen Brain Reference Atlas (Ding et al., 2016), NIH 3D 3DPX-020960, CC BY 4.0.”

The checked-in GLB was reduced from the NIH 653,212-triangle source with `scripts/optimize-brain-model.mjs` to 50,907 triangles (about 1.1 MB), using `EXT_meshopt_compression` with an uncompressed fallback. The source has no UVs or texture maps; the optimized mesh carries vertex-color cavity shading, while the scene supplies the pale lavender-grey PBR finish and glass dome.
