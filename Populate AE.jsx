// Populate AE.jsx
// ScriptUI Panel — scatter selected 3D layers via a SCATTER CONTROL null.
// Compatible with After Effects CC 2019+ (AE 16.x+).
// Install: copy to .../Scripts/ScriptUI Panels/ and open via Window menu.

(function (thisObj) {

    // ─── Constants ────────────────────────────────────────────────────────────

    var CTRL_NAME  = "SCATTER CONTROL";
    var ALGO_NAMES = ["Random", "Noise", "Fractal Noise", "Voronoi", "Cellular", "Halton"];

    var DEFAULTS = {
        algo:      1,
        scatterX:  500,
        scatterY:  500,
        scatterZ:  300,
        influence: 1.0,
        scale:     0.20,
        detail:    3,
        seed:      1
    };

    var SLIDER_DEFS = [
        { key: "scatterX",  name: "Scatter X", min: 0,    max: 4000, dec: 0 },
        { key: "scatterY",  name: "Scatter Y", min: 0,    max: 4000, dec: 0 },
        { key: "scatterZ",  name: "Scatter Z", min: 0,    max: 2000, dec: 0 },
        { key: "influence", name: "Influence", min: 0,    max: 4,    dec: 2 },
        { key: "scale",     name: "Scale",     min: 0.01, max: 2,    dec: 2 },
        { key: "detail",    name: "Detail",    min: 1,    max: 8,    dec: 0 },
        { key: "seed",      name: "Seed",      min: 0,    max: 9999, dec: 0 }
    ];

    // ─── UI Builder ───────────────────────────────────────────────────────────

    function buildUI(panel) {
        panel.orientation    = "column";
        panel.alignChildren  = ["fill", "top"];
        panel.spacing        = 5;
        panel.margins        = [10, 10, 10, 10];

        // ── Header ──────────────────────────────────────────────────────────
        var headerGrp = panel.add("group");
        headerGrp.orientation   = "row";
        headerGrp.alignChildren = ["center", "center"];
        headerGrp.alignment     = "fill";
        var titleTxt = headerGrp.add("statictext", undefined, "POPULATE AE");
        titleTxt.justify = "center";

        addRule(panel);

        // ── Algorithm row ────────────────────────────────────────────────────
        var algoGrp = panel.add("group");
        algoGrp.orientation   = "row";
        algoGrp.alignChildren = ["left", "center"];
        algoGrp.alignment     = "fill";
        var algoLbl = algoGrp.add("statictext", undefined, "Algorithm:");
        algoLbl.preferredSize.width = 68;
        algoLbl.justify = "right";
        var algoDD = algoGrp.add("dropdownlist", undefined, ALGO_NAMES);
        algoDD.selection = 0;
        algoDD.alignment = "fill";

        addRule(panel);

        // ── Distribution sliders ──────────────────────────────────────────────
        addSectionLabel(panel, "Distribution");
        var sliderWidgets = {};
        for (var i = 0; i < 3; i++) {
            var d = SLIDER_DEFS[i];
            sliderWidgets[d.key] = addSliderRow(panel, d.name, d.min, d.max,
                                                DEFAULTS[d.key], d.dec);
        }

        addRule(panel);

        // ── Noise sliders ─────────────────────────────────────────────────────
        addSectionLabel(panel, "Noise");
        for (var j = 3; j < SLIDER_DEFS.length; j++) {
            var nd = SLIDER_DEFS[j];
            sliderWidgets[nd.key] = addSliderRow(panel, nd.name, nd.min, nd.max,
                                                 DEFAULTS[nd.key], nd.dec);
        }

        addRule(panel);

        // ── Action buttons ────────────────────────────────────────────────────
        var scatterBtn = panel.add("button", undefined, "SCATTER");
        scatterBtn.alignment          = "fill";
        scatterBtn.preferredSize.height = 26;

        var actGrp = panel.add("group");
        actGrp.orientation   = "row";
        actGrp.alignChildren = ["fill", "center"];
        actGrp.alignment     = "fill";
        var relinkBtn = actGrp.add("button", undefined, "Re-link Selection");
        relinkBtn.alignment = "fill";
        var removeBtn = actGrp.add("button", undefined, "Remove");
        removeBtn.preferredSize.width = 72;

        addRule(panel);

        // ── Status line ───────────────────────────────────────────────────────
        var statusTxt = panel.add("statictext", undefined, "Ready.", {truncate: "middle"});
        statusTxt.alignment = "fill";
        statusTxt.justify   = "left";

        // ── Footnote ──────────────────────────────────────────────────────────
        var footnoteTxt = panel.add("statictext", undefined, "created by cantopia.work");
        footnoteTxt.alignment = "fill";
        footnoteTxt.justify   = "center";

        // ── Helpers ───────────────────────────────────────────────────────────

        function setStatus(msg) {
            statusTxt.text = msg;
            try { statusTxt.window.update(); } catch (e) {}
        }

        function readOpts() {
            var opts = { algo: algoDD.selection ? algoDD.selection.index + 1 : 1 };
            for (var k = 0; k < SLIDER_DEFS.length; k++) {
                opts[SLIDER_DEFS[k].key] = sliderWidgets[SLIDER_DEFS[k].key].getValue();
            }
            return opts;
        }

        // ── Wire callbacks ────────────────────────────────────────────────────

        scatterBtn.onClick = function () { scatter(readOpts(), setStatus); };
        relinkBtn.onClick  = function () { rebindSelection(setStatus); };
        removeBtn.onClick  = function () { removeFromScatter(setStatus); };
    }

    // ── ScriptUI utility helpers ──────────────────────────────────────────────

    function addRule(parent) {
        var rule = parent.add("panel", undefined, undefined);
        rule.alignment     = "fill";
        rule.preferredSize = [0, 2];
    }

    function addSectionLabel(parent, text) {
        var lbl = parent.add("statictext", undefined, text);
        lbl.justify   = "left";
        lbl.alignment = "fill";
    }

    function addSliderRow(parent, label, min, max, defaultVal, decimals) {
        var grp = parent.add("group");
        grp.orientation   = "row";
        grp.alignChildren = ["left", "center"];
        grp.alignment     = "fill";
        grp.spacing       = 4;

        var lbl = grp.add("statictext", undefined, label + ":");
        lbl.preferredSize.width = 68;
        lbl.justify = "right";

        var slider = grp.add("slider", undefined, defaultVal, min, max);
        slider.alignment = "fill";
        slider.preferredSize.width = 100;

        var edit = grp.add("edittext", undefined, fmtNum(defaultVal, decimals));
        edit.preferredSize.width = 44;

        slider.onChanging = function () {
            edit.text = fmtNum(slider.value, decimals);
        };

        edit.onChange = function () {
            var v = parseFloat(edit.text);
            if (!isNaN(v)) {
                v = clamp(v, min, max);
                slider.value = v;
                edit.text = fmtNum(v, decimals);
            } else {
                edit.text = fmtNum(slider.value, decimals);
            }
        };

        return {
            getValue: function () { return slider.value; }
        };
    }

    function fmtNum(n, dec) {
        return dec === 0 ? Math.round(n).toString() : n.toFixed(dec);
    }

    function clamp(v, lo, hi) {
        return v < lo ? lo : (v > hi ? hi : v);
    }

    // ─── Core: Scatter ────────────────────────────────────────────────────────

    function scatter(opts, setStatus) {
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            setStatus("Error: No active composition.");
            return;
        }

        var sel = getFilteredSelection(comp);
        if (sel.length === 0) {
            setStatus("Error: Select at least one layer (not SCATTER CONTROL).");
            return;
        }

        app.beginUndoGroup("Scatter AE");
        try {
            var ctrl = getOrCreateControl(comp, opts);

            for (var j = 0; j < sel.length; j++) {
                var layer = sel[j];

                // Ensure 3D
                layer.threeDLayer = true;

                var pos = layer.transform.position;

                // Turn off dimension separation (X/Y/Z split) before writing expression
                if (pos.dimensionsSeparated) pos.dimensionsSeparated = false;

                // Back up any existing position expression to layer.comment
                var prevExpr = (pos.expression && pos.expression.length > 0) ? pos.expression : "";
                backupExprToComment(layer, prevExpr);

                // Get a clean (expression-free) base position snapshot
                if (prevExpr.length > 0) pos.expression = "";
                var basePos = pos.valueAtTime(comp.time, false);

                // Sequential UID within this scatter batch (1-based)
                var uid = j + 1;

                pos.expression = buildExpression(basePos, uid);
            }

            // Restore user's layer selection (deselect ctrl, keep original sel)
            ctrl.selected = false;
            for (var k = 0; k < sel.length; k++) sel[k].selected = true;

            setStatus("Scattered " + sel.length + " layer" + (sel.length !== 1 ? "s" : "") + ".");
        } catch (e) {
            setStatus("Error: " + e.message);
        }
        app.endUndoGroup();
    }

    // ─── Core: Re-link ────────────────────────────────────────────────────────
    // Re-writes the position expression for already-scattered layers,
    // preserving their original UID and base position.

    function rebindSelection(setStatus) {
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            setStatus("Error: No active composition.");
            return;
        }

        if (!findControl(comp)) {
            setStatus("Error: No " + CTRL_NAME + " found in this comp.");
            return;
        }

        var sel = getFilteredSelection(comp);
        if (sel.length === 0) {
            setStatus("Error: Select at least one scattered layer.");
            return;
        }

        app.beginUndoGroup("Scatter AE: Re-link");
        try {
            var count = 0;
            for (var j = 0; j < sel.length; j++) {
                var layer = sel[j];
                var pos   = layer.transform.position;
                var expr  = pos.expression ? pos.expression : "";

                var uid  = extractUID(expr);
                var base = extractBase(expr);

                if (uid !== null && base !== null) {
                    if (pos.dimensionsSeparated) pos.dimensionsSeparated = false;
                    pos.expression = buildExpression(base, uid);
                    count++;
                }
            }
            setStatus("Re-linked " + count + " layer" + (count !== 1 ? "s" : "") + ".");
        } catch (e) {
            setStatus("Error: " + e.message);
        }
        app.endUndoGroup();
    }

    // ─── Core: Remove ─────────────────────────────────────────────────────────
    // Clears the scatter expression and restores any backed-up expression.

    function removeFromScatter(setStatus) {
        var comp = app.project.activeItem;
        if (!comp || !(comp instanceof CompItem)) {
            setStatus("Error: No active composition.");
            return;
        }

        var sel = getFilteredSelection(comp);
        if (sel.length === 0) {
            setStatus("Error: Select layers to remove from scatter.");
            return;
        }

        app.beginUndoGroup("Scatter AE: Remove");
        try {
            var count = 0;
            for (var j = 0; j < sel.length; j++) {
                var layer = sel[j];
                var pos   = layer.transform.position;
                var expr  = pos.expression ? pos.expression : "";

                if (expr.indexOf("SCATTER_UID:") !== -1) {
                    var comment  = layer.comment ? layer.comment : "";
                    var prevExpr = extractPrevFromComment(comment);
                    pos.expression = prevExpr;
                    layer.comment  = removeBackupFromComment(comment);
                    count++;
                }
            }
            setStatus("Removed from " + count + " layer" + (count !== 1 ? "s" : "") + ".");
        } catch (e) {
            setStatus("Error: " + e.message);
        }
        app.endUndoGroup();
    }

    // ─── Null + Effects ───────────────────────────────────────────────────────

    function findControl(comp) {
        for (var i = 1; i <= comp.numLayers; i++) {
            try {
                if (comp.layers[i].name === CTRL_NAME) return comp.layers[i];
            } catch (e) {}
        }
        return null;
    }

    function getOrCreateControl(comp, opts) {
        var ctrl  = findControl(comp);
        var isNew = !ctrl;

        if (isNew) {
            ctrl = comp.layers.addNull();
            ctrl.name        = CTRL_NAME;
            ctrl.threeDLayer = true;
            ctrl.label       = 14; // orange label in AE
            ctrl.transform.position.setValue([comp.width / 2, comp.height / 2, 0]);
        }

        var fx = ctrl.property("Effects");

        // Remove any stale "Dropdown Control" effects left by a previous failed run
        // (when ADBE Dropdown Control was used but .name failed to set)
        removeUnnamedDropdowns(fx);

        // ── Algorithm — Slider Control (1=Random … 6=Halton) ─────────────────
        // Slider is used instead of Dropdown Control because Dropdown Control's
        // .name setter silently fails on many AE builds, which breaks expressions.
        if (!findEffectByName(fx, "Algorithm")) {
            var algoFx = fx.addProperty("ADBE Slider Control");
            algoFx.name = "Algorithm";
            if (isNew) {
                try { algoFx.property(1).setValue(opts.algo); } catch (e) {}
            }
        }

        // ── Slider Controls ───────────────────────────────────────────────────
        for (var i = 0; i < SLIDER_DEFS.length; i++) {
            var d = SLIDER_DEFS[i];
            if (!findEffectByName(fx, d.name)) {
                var sf = fx.addProperty("ADBE Slider Control");
                sf.name = d.name;
                if (isNew) {
                    try { sf.property(1).setValue(opts[d.key]); } catch (e) {}
                }
            }
        }

        // ── Use Origin (Checkbox Control) ─────────────────────────────────────
        if (!findEffectByName(fx, "Use Origin")) {
            var cbFx = fx.addProperty("ADBE Checkbox Control");
            cbFx.name = "Use Origin";
            // Default is 0 (offset mode)
        }

        return ctrl;
    }

    function findEffectByName(fxGroup, name) {
        for (var i = 1; i <= fxGroup.numProperties; i++) {
            try {
                if (fxGroup.property(i).name === name) return fxGroup.property(i);
            } catch (e) {}
        }
        return null;
    }

    // Remove leftover "Dropdown Control" effects from a previous failed run
    // where ADBE Dropdown Control was added but its .name setter didn't stick.
    function removeUnnamedDropdowns(fxGroup) {
        // Iterate backwards so removing doesn't shift indices
        for (var i = fxGroup.numProperties; i >= 1; i--) {
            try {
                var fx = fxGroup.property(i);
                if (fx.name === "Dropdown Control" || fx.name === "Menu") {
                    try { fx.remove(); } catch (e) {}
                }
            } catch (e) {}
        }
    }

    // ─── Expression Builder ───────────────────────────────────────────────────

    function buildExpression(basePos, uid) {
        var bx = (basePos[0] || 0).toFixed(4);
        var by = (basePos[1] || 0).toFixed(4);
        var bz = (basePos[2] || 0).toFixed(4);

        // prettier-ignore
        var lines = [
            "// SCATTER_UID:" + uid,
            "// SCATTER_BASE:[" + bx + "," + by + "," + bz + "]",
            "// Auto-generated by Scatter AE — do not edit manually.",
            "",
            "var ctrl   = thisComp.layer(\"" + CTRL_NAME + "\");",
            "var algo   = ctrl.effect(\"Algorithm\")(1).value;",
            "var sx     = ctrl.effect(\"Scatter X\")(1).value;",
            "var sy     = ctrl.effect(\"Scatter Y\")(1).value;",
            "var sz     = ctrl.effect(\"Scatter Z\")(1).value;",
            "var inf    = ctrl.effect(\"Influence\")(1).value;",
            "var scl    = Math.max(0.001, ctrl.effect(\"Scale\")(1).value);",
            "var det    = Math.round(ctrl.effect(\"Detail\")(1).value);",
            "var sd     = ctrl.effect(\"Seed\")(1).value;",
            "var useOrg = ctrl.effect(\"Use Origin\")(1).value;",
            "",
            "var id   = " + uid + ";",
            "var base = [" + bx + ", " + by + ", " + bz + "];",
            "",
            "seedRandom(Math.floor(sd) * 9973 + id, true);",
            "",
            "// ─── Algorithm helpers ───────────────────────────────────────",
            "function hash(n) {",
            "  return ((Math.sin(n * 127.1 + sd * 311.7) * 43758.5453) % 1 + 1) % 1;",
            "}",
            "function frac(n) {",
            "  n = n - Math.floor(n);",
            "  return n < 0 ? n + 1 : n;",
            "}",
            "// Fractal Noise (fBm): sum of noise octaves",
            "function fnoise(p) {",
            "  var v = 0, a = 1, f = 1, mx = 0;",
            "  var oct = Math.max(1, det);",
            "  for (var i = 0; i < oct; i++) {",
            "    v += a * noise([p[0]*f, p[1]*f, p[2]*f]);",
            "    mx += a;",
            "    a *= 0.5;",
            "    f *= 2;",
            "  }",
            "  return v / Math.max(mx, 1e-6);",
            "}",
            "// Voronoi F1: closest-feature distance across a 3x3x3 neighbourhood",
            "function voronoiF1(p) {",
            "  var ip = [Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2])];",
            "  var fp = [p[0]-ip[0], p[1]-ip[1], p[2]-ip[2]];",
            "  var minD = 8;",
            "  for (var xi = -1; xi <= 1; xi++) {",
            "    for (var yi = -1; yi <= 1; yi++) {",
            "      for (var zi = -1; zi <= 1; zi++) {",
            "        var h  = ip[0]+xi + (ip[1]+yi)*57 + (ip[2]+zi)*113;",
            "        var jx = frac(hash(h));",
            "        var jy = frac(hash(h + 1.3));",
            "        var jz = frac(hash(h + 2.7));",
            "        var dx = xi + jx - fp[0];",
            "        var dy = yi + jy - fp[1];",
            "        var dz = zi + jz - fp[2];",
            "        var l  = dx*dx + dy*dy + dz*dz;",
            "        if (l < minD) minD = l;",
            "      }",
            "    }",
            "  }",
            "  return Math.sqrt(minD);",
            "}",
            "// Halton low-discrepancy sequence for quasi-random coverage",
            "function halton(i, b) {",
            "  var f = 1, r = 0;",
            "  while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); }",
            "  return r;",
            "}",
            "",
            "// ─── Per-layer coordinate (scaled by id for spread) ─────────",
            "var p = [id * scl, id * scl * 1.3 + 17.0, id * scl * 2.1 + 91.0];",
            "",
            "// ─── Evaluate chosen algorithm → o in approx [-1, 1]^3 ─────",
            "var o = [0, 0, 0];",
            "if (algo == 1) {",
            "  o = [random(-1, 1), random(-1, 1), random(-1, 1)];",
            "} else if (algo == 2) {",
            "  o = [noise(p), noise([p[1],p[2],p[0]]), noise([p[2],p[0],p[1]])];",
            "} else if (algo == 3) {",
            "  o = [fnoise(p), fnoise([p[1],p[2],p[0]]), fnoise([p[2],p[0],p[1]])];",
            "} else if (algo == 4) {",
            "  var vd = voronoiF1(p);",
            "  o = [Math.sin(vd * 7.0) * 0.8, Math.cos(vd * 5.0) * 0.8, Math.sin(vd * 3.0) * 0.8];",
            "} else if (algo == 5) {",
            "  o = [hash(id*3)*2-1, hash(id*3+1)*2-1, hash(id*3+2)*2-1];",
            "} else {",
            "  o = [halton(id+1,2)*2-1, halton(id+1,3)*2-1, halton(id+1,5)*2-1];",
            "}",
            "",
            "// ─── Apply scatter ────────────────────────────────────────────",
            "var offset = [o[0]*sx*inf, o[1]*sy*inf, o[2]*sz*inf];",
            "var anchor = (useOrg == 1) ? ctrl.toWorld([0,0,0]) : base;",
            "[anchor[0]+offset[0], anchor[1]+offset[1], anchor[2]+offset[2]]"
        ];

        return lines.join("\n");
    }

    // ─── Utilities: selection ─────────────────────────────────────────────────

    function getFilteredSelection(comp) {
        var sel = [];
        var raw = comp.selectedLayers;
        for (var i = 0; i < raw.length; i++) {
            if (raw[i].name !== CTRL_NAME) sel.push(raw[i]);
        }
        return sel;
    }

    // ─── Utilities: expression comment metadata ───────────────────────────────

    function extractUID(expr) {
        var m = expr.match(/\/\/ SCATTER_UID:(\d+)/);
        return m ? parseInt(m[1], 10) : null;
    }

    function extractBase(expr) {
        var m = expr.match(/\/\/ SCATTER_BASE:\[([\d.,-]+)\]/);
        if (!m) return null;
        var parts = m[1].split(",");
        if (parts.length !== 3) return null;
        return [parseFloat(parts[0]), parseFloat(parts[1]), parseFloat(parts[2])];
    }

    // ─── Utilities: layer.comment backup ─────────────────────────────────────

    var COMMENT_START = "SCATTER_PREV_EXPR_START";
    var COMMENT_END   = "SCATTER_PREV_EXPR_END";

    function backupExprToComment(layer, prevExpr) {
        var c = layer.comment ? layer.comment : "";
        c = removeBackupFromComment(c);  // remove stale backup first
        var block = COMMENT_START + "\n" + prevExpr + "\n" + COMMENT_END;
        layer.comment = c.length > 0 ? (c + "\n" + block) : block;
    }

    function extractPrevFromComment(comment) {
        var si = comment.indexOf(COMMENT_START);
        var ei = comment.indexOf(COMMENT_END);
        if (si === -1 || ei === -1 || ei <= si) return "";
        // Content is between COMMENT_START\n and \nCOMMENT_END
        var inner = comment.substring(si + COMMENT_START.length, ei);
        // Strip leading/trailing newlines added as delimiters
        return inner.replace(/^\n|\n$/g, "");
    }

    function removeBackupFromComment(comment) {
        var si = comment.indexOf(COMMENT_START);
        if (si === -1) return comment;
        var ei = comment.indexOf(COMMENT_END, si);
        if (ei === -1) return comment;
        var before = comment.substring(0, si);
        var after  = comment.substring(ei + COMMENT_END.length);
        var result = before + after;
        // Collapse leftover blank lines
        return result.replace(/^\n+|\n+$/g, "");
    }

    // ─── Panel boot ───────────────────────────────────────────────────────────

    var panel;
    if (thisObj instanceof Panel) {
        // Running as a docked ScriptUI Panel
        panel = thisObj;
    } else {
        // Running as a floating script window
        panel = new Window("palette", "Populate AE", undefined, {resizeable: true});
    }

    buildUI(panel);

    if (panel instanceof Window) {
        panel.center();
        panel.show();
    } else {
        panel.layout.layout(true);
        panel.layout.resize();
        panel.onResizing = panel.onResize = function () {
            panel.layout.resize();
        };
    }

})(this);
