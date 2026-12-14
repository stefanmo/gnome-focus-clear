UUID := focus-clear@stefanmo.github.io
ZIP  := $(UUID).shell-extension.zip

.PHONY: pack install uninstall clean

pack: $(ZIP)

$(ZIP): metadata.json extension.js LICENSE
	gnome-extensions pack --force --extra-source=LICENSE .

install: $(ZIP)
	gnome-extensions install --force $(ZIP)
	@echo
	@echo "Installed. On Wayland, log out and back in, then run:"
	@echo "  gnome-extensions enable $(UUID)"
	@echo "On X11, press Alt+F2, type r, Enter, then run the command above."

uninstall:
	-gnome-extensions disable $(UUID)
	gnome-extensions uninstall $(UUID)

clean:
	rm -f $(ZIP)
