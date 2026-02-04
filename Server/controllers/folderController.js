const Item = require("../models/Folder");

// Comprehensive list of allowed file extensions
const VALID_EXTENSIONS = {
  // Programming Languages
  ".js": "JavaScript",
  ".ts": "TypeScript",
  ".tsx": "TypeScript React",
  ".jsx": "JavaScript React",
  ".py": "Python",
  ".java": "Java",
  ".cpp": "C++",
  ".c": "C",
  ".cs": "C#",
  ".rb": "Ruby",
  ".go": "Go",
  ".rs": "Rust",
  ".php": "PHP",
  ".swift": "Swift",
  ".kt": "Kotlin",
  ".scala": "Scala",
  ".r": "R",
  ".lua": "Lua",
  ".pl": "Perl",
  ".sh": "Shell Script",
  ".bash": "Bash",
  ".groovy": "Groovy",
  ".gradle": "Gradle",
  ".m": "Objective-C",
  ".mm": "Objective-C++",
  ".h": "C Header",
  ".hpp": "C++ Header",
  ".vb": "Visual Basic",
  ".vbs": "VBScript",
  ".ps1": "PowerShell",
  ".asm": "Assembly",
  ".java": "Java",
  ".clj": "Clojure",
  ".cljs": "ClojureScript",
  ".ex": "Elixir",
  ".exs": "Elixir Script",
  ".erl": "Erlang",
  ".hrl": "Erlang Header",
  ".fs": "F#",
  ".fsx": "F# Script",
  ".fsi": "F# Interface",
  ".ml": "OCaml",
  ".mli": "OCaml Interface",
  ".hs": "Haskell",
  ".lhs": "Literate Haskell",
  ".jl": "Julia",
  ".nim": "Nim",
  ".nims": "Nim Script",
  ".d": "D Language",
  ".dart": "Dart",
  ".pas": "Pascal",
  ".pp": "Pascal",
  ".asm": "Assembly",
  ".s": "Assembly",

  // Markup & Web
  ".html": "HTML",
  ".htm": "HTML",
  ".xml": "XML",
  ".xhtml": "XHTML",
  ".css": "CSS",
  ".scss": "SCSS",
  ".sass": "SASS",
  ".less": "LESS",
  ".json": "JSON",
  ".jsonc": "JSON with Comments",
  ".yaml": "YAML",
  ".yml": "YAML",
  ".toml": "TOML",
  ".ini": "INI",
  ".cfg": "Configuration",
  ".conf": "Configuration",
  ".config": "Configuration",
  ".properties": "Properties",

  // Documents & Text
  ".pdf": "PDF",
  ".txt": "Plain Text",
  ".md": "Markdown",
  ".markdown": "Markdown",
  ".rst": "reStructuredText",
  ".tex": "LaTeX",
  ".doc": "Word Document",
  ".docx": "Word Document",
  ".odt": "OpenDocument Text",
  ".rtf": "Rich Text Format",
  ".csv": "CSV",
  ".tsv": "TSV",
  ".xlsx": "Excel Spreadsheet",
  ".xls": "Excel Spreadsheet",
  ".ods": "OpenDocument Spreadsheet",

  // Images
  ".jpg": "JPEG Image",
  ".jpeg": "JPEG Image",
  ".png": "PNG Image",
  ".gif": "GIF Image",
  ".svg": "SVG Image",
  ".ico": "Icon",
  ".webp": "WebP Image",
  ".bmp": "Bitmap Image",
  ".tiff": "TIFF Image",
  ".tif": "TIFF Image",
  ".psd": "Photoshop",
  ".ai": "Adobe Illustrator",

  // Archives & Compression
  ".zip": "ZIP Archive",
  ".rar": "RAR Archive",
  ".7z": "7-Zip Archive",
  ".tar": "TAR Archive",
  ".gz": "GZIP Archive",
  ".tar.gz": "TAR GZIP Archive",
  ".bz2": "BZIP2 Archive",
  ".xz": "XZ Archive",

  // Data & Database
  ".sql": "SQL Script",
  ".db": "Database",
  ".sqlite": "SQLite Database",
  ".sqlite3": "SQLite Database",
  ".mdb": "Microsoft Access",

  // Other Common Files
  ".env": "Environment Variables",
  ".gitignore": "Git Ignore",
  ".gitattributes": "Git Attributes",
  ".editorconfig": "Editor Config",
  ".eslintrc": "ESLint Config",
  ".prettierrc": "Prettier Config",
  ".babelrc": "Babel Config",
  ".npmrc": "NPM Config",
  ".yarnrc": "Yarn Config",
  ".log": "Log File",
  ".lock": "Lock File",
  ".map": "Source Map",
  ".min.js": "Minified JavaScript",
  ".min.css": "Minified CSS",
};

const validateFileExtension = (filename) => {
  const ext = filename.substring(filename.lastIndexOf(".")).toLowerCase();
  return VALID_EXTENSIONS.hasOwnProperty(ext) ? ext : null;
};

// Create a new folder or file
exports.createItem = async (req, res) => {
  try {
    const { name, type, parentId } = req.body;
    const userId = req.userId;

    // Validate input
    if (!name || !type || !["folder", "file"].includes(type)) {
      return res
        .status(400)
        .json({ message: "Invalid input. Name and type are required." });
    }

    // If type is file, validate extension
    let extension = null;
    if (type === "file") {
      extension = validateFileExtension(name);
      if (!extension) {
        const supportedExts = Object.keys(VALID_EXTENSIONS)
          .slice(0, 10)
          .join(", ");
        return res.status(400).json({
          message: `Invalid file extension. Supported files: programming languages, documents, images, archives, and more. Examples: ${supportedExts}...`,
        });
      }
    }

    // If parentId is provided, verify parent exists and is a folder
    if (parentId) {
      const parent = await Item.findById(parentId);
      if (
        !parent ||
        parent.type !== "folder" ||
        parent.userId.toString() !== userId
      ) {
        return res
          .status(404)
          .json({ message: "Parent folder not found or unauthorized" });
      }
    }

    // Create new item
    const newItem = new Item({
      name,
      type,
      userId,
      parentId: parentId || null,
      extension,
    });

    await newItem.save();

    res.status(201).json({
      message: `${type === "folder" ? "Folder" : "File"} created successfully`,
      item: newItem,
    });
  } catch (error) {
    console.error("Error creating item:", error);
    res.status(500).json({ message: "Error creating item" });
  }
};

// Get folder structure tree for logged-in user
exports.getFolderStructure = async (req, res) => {
  try {
    const userId = req.userId;

    // Fetch all items for this user
    const items = await Item.find({ userId }).sort({ type: -1, name: 1 });

    // Build tree structure
    const buildTree = (parentId = null) => {
      return items
        .filter(
          (item) =>
            item.parentId?.toString() === parentId?.toString() ||
            (!parentId && !item.parentId),
        )
        .map((item) => ({
          id: item._id,
          name: item.name,
          type: item.type,
          extension: item.extension,
          children: item.type === "folder" ? buildTree(item._id) : undefined,
          createdAt: item.createdAt,
        }));
    };

    const treeStructure = buildTree();

    res.status(200).json({
      message: "Folder structure retrieved successfully",
      data: treeStructure,
    });
  } catch (error) {
    console.error("Error fetching folder structure:", error);
    res.status(500).json({ message: "Error fetching folder structure" });
  }
};

// Get items by parent ID (for nested fetching)
exports.getItemsByParent = async (req, res) => {
  try {
    const { parentId } = req.params;
    const userId = req.userId;

    const items = await Item.find({
      userId,
      parentId: parentId || null,
    }).sort({ type: -1, name: 1 });

    res.status(200).json({
      message: "Items retrieved successfully",
      data: items,
    });
  } catch (error) {
    console.error("Error fetching items:", error);
    res.status(500).json({ message: "Error fetching items" });
  }
};

// Delete an item (folder or file)
exports.deleteItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.userId;

    // Find the item
    const item = await Item.findById(itemId);
    if (!item || item.userId.toString() !== userId) {
      return res
        .status(404)
        .json({ message: "Item not found or unauthorized" });
    }

    // If it's a folder, delete all children recursively
    if (item.type === "folder") {
      const deleteChildren = async (parentId) => {
        const children = await Item.find({ parentId, userId });
        for (const child of children) {
          if (child.type === "folder") {
            await deleteChildren(child._id);
          }
          await Item.findByIdAndDelete(child._id);
        }
      };
      await deleteChildren(itemId);
    }

    // Delete the item itself
    await Item.findByIdAndDelete(itemId);

    res.status(200).json({
      message: "Item deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting item:", error);
    res.status(500).json({ message: "Error deleting item" });
  }
};

// Rename an item
exports.renameItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { name } = req.body;
    const userId = req.userId;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    // Find the item
    const item = await Item.findById(itemId);
    if (!item || item.userId.toString() !== userId) {
      return res
        .status(404)
        .json({ message: "Item not found or unauthorized" });
    }

    // Validate file extension if it's a file
    if (item.type === "file") {
      const extension = validateFileExtension(name);
      if (!extension) {
        const supportedExts = Object.keys(VALID_EXTENSIONS)
          .slice(0, 10)
          .join(", ");
        return res.status(400).json({
          message: `Invalid file extension. Supported files: programming languages, documents, images, archives, and more. Examples: ${supportedExts}...`,
        });
      }
      item.extension = extension;
    }

    item.name = name;
    await item.save();

    res.status(200).json({
      message: "Item renamed successfully",
      item,
    });
  } catch (error) {
    console.error("Error renaming item:", error);
    res.status(500).json({ message: "Error renaming item" });
  }
};

// Move item to different parent folder
exports.moveItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { newParentId } = req.body;
    const userId = req.userId;

    // Find the item
    const item = await Item.findById(itemId);
    if (!item || item.userId.toString() !== userId) {
      return res
        .status(404)
        .json({ message: "Item not found or unauthorized" });
    }

    // If newParentId is provided, verify parent exists and is a folder
    if (newParentId) {
      const parent = await Item.findById(newParentId);
      if (
        !parent ||
        parent.type !== "folder" ||
        parent.userId.toString() !== userId
      ) {
        return res
          .status(404)
          .json({ message: "Target folder not found or unauthorized" });
      }
    }

    item.parentId = newParentId || null;
    await item.save();

    res.status(200).json({
      message: "Item moved successfully",
      item,
    });
  } catch (error) {
    console.error("Error moving item:", error);
    res.status(500).json({ message: "Error moving item" });
  }
};
