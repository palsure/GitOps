/// Demo Flutter Mobile App - Unified GitOps Platform
/// PlatformCon 2026
///
/// Mobile client demonstrating integration with GitOps-managed backend services.

import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

void main() {
  runApp(const DemoApp());
}

class DemoApp extends StatelessWidget {
  const DemoApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'GitOps Workshop',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: const Color(0xFF0F0F1A),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFF00D4AA),
          secondary: Color(0xFF6C5CE7),
          surface: Color(0xFF1A1A2E),
          error: Color(0xFFE74C3C),
        ),
      ),
      home: const HomePage(),
    );
  }
}

class Item {
  final String id;
  final String name;
  final String description;
  final String createdAt;

  Item({
    required this.id,
    required this.name,
    required this.description,
    required this.createdAt,
  });

  factory Item.fromJson(Map<String, dynamic> json) {
    return Item(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      description: json['description'] ?? '',
      createdAt: json['created_at'] ?? '',
    );
  }
}

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  static const String apiUrl = 'http://localhost:3000';
  
  List<Item> items = [];
  String? healthStatus;
  bool loading = true;
  String? error;
  
  final nameController = TextEditingController();
  final descriptionController = TextEditingController();

  @override
  void initState() {
    super.initState();
    fetchHealth();
    fetchItems();
  }

  Future<void> fetchHealth() async {
    try {
      final response = await http.get(Uri.parse('$apiUrl/health'));
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        setState(() => healthStatus = data['status']);
      }
    } catch (e) {
      debugPrint('Health check failed: $e');
    }
  }

  Future<void> fetchItems() async {
    setState(() => loading = true);
    try {
      final response = await http.get(Uri.parse('$apiUrl/api/items'));
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        setState(() {
          items = (data['items'] as List)
              .map((item) => Item.fromJson(item))
              .toList();
          error = null;
        });
      }
    } catch (e) {
      setState(() => error = 'Failed to fetch items. Is the API running?');
    } finally {
      setState(() => loading = false);
    }
  }

  Future<void> createItem() async {
    if (nameController.text.isEmpty) return;

    try {
      final response = await http.post(
        Uri.parse('$apiUrl/api/items'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'name': nameController.text,
          'description': descriptionController.text,
        }),
      );

      if (response.statusCode == 201) {
        nameController.clear();
        descriptionController.clear();
        fetchItems();
      }
    } catch (e) {
      setState(() => error = 'Failed to create item');
    }
  }

  Future<void> deleteItem(String id) async {
    try {
      await http.delete(Uri.parse('$apiUrl/api/items/$id'));
      fetchItems();
    } catch (e) {
      setState(() => error = 'Failed to delete item');
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Header
              Center(
                child: Column(
                  children: [
                    const Text(
                      'Zero Broken Deploys',
                      style: TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.w800,
                        color: Color(0xFF00D4AA),
                      ),
                    ),
                    const SizedBox(height: 4),
                    const Text(
                      'Multi-Platform GitOps • PlatformCon 2026',
                      style: TextStyle(
                        fontSize: 16,
                        color: Color(0xFF888888),
                      ),
                    ),
                    const SizedBox(height: 16),
                    if (healthStatus != null)
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 8,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFF1A1A2E),
                          borderRadius: BorderRadius.circular(50),
                          border: Border.all(color: const Color(0xFF00D4AA)),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Container(
                              width: 8,
                              height: 8,
                              decoration: const BoxDecoration(
                                color: Color(0xFF00D4AA),
                                shape: BoxShape.circle,
                              ),
                            ),
                            const SizedBox(width: 8),
                            Text(
                              'API: $healthStatus',
                              style: const TextStyle(fontSize: 14),
                            ),
                          ],
                        ),
                      ),
                  ],
                ),
              ),
              
              const SizedBox(height: 24),

              // Create Item Card
              _buildCard(
                title: 'Create Item',
                child: Column(
                  children: [
                    _buildTextField(
                      controller: nameController,
                      hint: 'Item name',
                    ),
                    const SizedBox(height: 12),
                    _buildTextField(
                      controller: descriptionController,
                      hint: 'Description (optional)',
                    ),
                    const SizedBox(height: 12),
                    SizedBox(
                      width: double.infinity,
                      child: ElevatedButton(
                        onPressed: createItem,
                        style: ElevatedButton.styleFrom(
                          backgroundColor: const Color(0xFF00D4AA),
                          foregroundColor: const Color(0xFF0F0F1A),
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                        child: const Text(
                          'Add Item',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // Items List Card
              _buildCard(
                title: 'Items (${items.length})',
                trailing: TextButton(
                  onPressed: fetchItems,
                  child: const Text('Refresh'),
                ),
                child: Column(
                  children: [
                    if (error != null)
                      Padding(
                        padding: const EdgeInsets.all(16),
                        child: Text(
                          error!,
                          style: const TextStyle(color: Color(0xFFE74C3C)),
                          textAlign: TextAlign.center,
                        ),
                      )
                    else if (loading)
                      const Padding(
                        padding: EdgeInsets.all(24),
                        child: CircularProgressIndicator(
                          color: Color(0xFF00D4AA),
                        ),
                      )
                    else if (items.isEmpty)
                      const Padding(
                        padding: EdgeInsets.all(24),
                        child: Text(
                          'No items yet. Create one above!',
                          style: TextStyle(color: Color(0xFF888888)),
                        ),
                      )
                    else
                      ...items.map((item) => _buildItemCard(item)),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildCard({
    required String title,
    Widget? trailing,
    required Widget child,
  }) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF1A1A2E),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: const Color(0xFF333355)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w600,
                ),
              ),
              if (trailing != null) trailing,
            ],
          ),
          const SizedBox(height: 12),
          child,
        ],
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String hint,
  }) {
    return TextField(
      controller: controller,
      style: const TextStyle(fontSize: 16),
      decoration: InputDecoration(
        hintText: hint,
        hintStyle: const TextStyle(color: Color(0xFF888888)),
        filled: true,
        fillColor: const Color(0xFF0F0F1A),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: Color(0xFF333355)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: Color(0xFF333355)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(8),
          borderSide: const BorderSide(color: Color(0xFF00D4AA)),
        ),
        contentPadding: const EdgeInsets.symmetric(
          horizontal: 12,
          vertical: 14,
        ),
      ),
    );
  }

  Widget _buildItemCard(Item item) {
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: const Color(0xFF0F0F1A),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: const Color(0xFF333355)),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  item.name,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const SizedBox(height: 2),
                Text(
                  item.description.isNotEmpty
                      ? item.description
                      : 'No description',
                  style: const TextStyle(
                    fontSize: 14,
                    color: Color(0xFF888888),
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  item.id,
                  style: const TextStyle(
                    fontSize: 12,
                    color: Color(0xFF6C5CE7),
                  ),
                ),
              ],
            ),
          ),
          OutlinedButton(
            onPressed: () => deleteItem(item.id),
            style: OutlinedButton.styleFrom(
              foregroundColor: const Color(0xFFE74C3C),
              side: const BorderSide(color: Color(0xFFE74C3C)),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
            ),
            child: const Text('Delete', style: TextStyle(fontSize: 12)),
          ),
        ],
      ),
    );
  }
}

