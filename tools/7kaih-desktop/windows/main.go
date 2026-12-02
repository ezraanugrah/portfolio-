// 7KAIH'ABA for Windows: one .exe that carries the whole game.
//
// A Unity game on Windows is a folder: the game .exe plus its _Data folder,
// UnityPlayer.dll and the Mono runtime. This launcher embeds that folder as
// a zip. The first time it runs it unpacks the game into
// %LOCALAPPDATA%\7KAIHABA\<version> and starts it; later runs start the
// game straight away.
//
// Built by ../package.sh, which puts the Unity Windows build into game.zip.
package main

import (
	"archive/zip"
	"bytes"
	_ "embed"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
	"unsafe"
)

//go:embed game.zip
var gameZip []byte

const (
	appFolder = "7KAIHABA"
	version   = "1.0"
	gameExe   = "7KAIHABA.exe"
	title     = "7KAIH'ABA"
)

func main() {
	base := os.Getenv("LOCALAPPDATA")
	if base == "" {
		base = os.TempDir()
	}
	dir := filepath.Join(base, appFolder, version)

	if !fileExists(filepath.Join(dir, gameExe)) {
		if err := install(dir); err != nil {
			showError(fmt.Sprintf("Game tidak bisa dipasang:\n%v", err))
			return
		}
	}

	cmd := exec.Command(filepath.Join(dir, gameExe))
	cmd.Dir = dir
	if err := cmd.Start(); err != nil {
		showError(fmt.Sprintf("Game tidak bisa dijalankan:\n%v", err))
	}
}

// install unpacks the game next to dir and then renames it into place, so a
// half-finished unpack (or a second launch at the same time) never leaves a
// broken game folder behind.
func install(dir string) error {
	if err := os.MkdirAll(filepath.Dir(dir), 0o755); err != nil {
		return err
	}
	tmp, err := os.MkdirTemp(filepath.Dir(dir), ".unpack-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(tmp)

	if err := unzip(gameZip, tmp); err != nil {
		return err
	}
	if err := os.Rename(tmp, dir); err != nil {
		if fileExists(filepath.Join(dir, gameExe)) {
			return nil // another launch finished first
		}
		return err
	}
	return nil
}

func unzip(data []byte, dest string) error {
	archive, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		return err
	}
	root := filepath.Clean(dest) + string(os.PathSeparator)
	for _, file := range archive.File {
		target := filepath.Join(dest, filepath.FromSlash(file.Name))
		if !strings.HasPrefix(target, root) {
			return fmt.Errorf("unexpected path in archive: %s", file.Name)
		}
		if file.FileInfo().IsDir() {
			if err := os.MkdirAll(target, 0o755); err != nil {
				return err
			}
			continue
		}
		if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
			return err
		}
		if err := extractFile(file, target); err != nil {
			return err
		}
	}
	return nil
}

func extractFile(file *zip.File, target string) error {
	src, err := file.Open()
	if err != nil {
		return err
	}
	defer src.Close()
	dst, err := os.OpenFile(target, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, 0o755)
	if err != nil {
		return err
	}
	if _, err := io.Copy(dst, src); err != nil {
		dst.Close()
		return err
	}
	return dst.Close()
}

func fileExists(path string) bool {
	info, err := os.Stat(path)
	return err == nil && !info.IsDir()
}

func showError(message string) {
	messageBox := syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW")
	text, _ := syscall.UTF16PtrFromString(message)
	caption, _ := syscall.UTF16PtrFromString(title)
	const iconError = 0x10
	messageBox.Call(0, uintptr(unsafe.Pointer(text)), uintptr(unsafe.Pointer(caption)), iconError)
}
